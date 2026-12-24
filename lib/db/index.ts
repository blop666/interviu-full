import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/lib/env";
import * as schema from "@/lib/db/schema";

type SqlClient = ReturnType<typeof postgres>;

/**
 * OID yang parser-nya ditimpa Drizzle.
 *
 * Daftar ini diambil VERBATIM dari `drizzle-orm/postgres-js/driver.js`
 * (fungsi `construct`):
 *
 *   const transparentParser = (val) => val;
 *   for (const type of ["1184","1082","1083","1114","1182","1185","1115","1231"]) {
 *     client.options.parsers[type] = transparentParser;
 *     client.options.serializers[type] = transparentParser;
 *   }
 *
 * `client.options.parsers` adalah Proxy TANPA trap `set`
 * (`postgres/src/index.js` -> `view(types.parsers, types.parser)`), jadi
 * penulisan di atas menerobos ke map parser milik client itu sendiri.
 *
 * Akibatnya: query yang TIDAK lewat mapper kolom Drizzle (mis.
 * `sql.unsafe(...)`) mengembalikan kolom tanggal/waktu sebagai string
 * PostgreSQL (`2027-01-23 11:14:50.557123+00`), bukan objek `Date`.
 * Kode hilir memakai `.getTime()` / `.toISOString()` -> `TypeError` ->
 * HTTP 500 di SELURUH route terotorisasi (EXEC-016).
 *
 * Fix: simpan parser asli SEBELUM `drizzle()` dipanggil, lalu pasang
 * kembali SESUDAH-nya. Mapper kolom Drizzle menerima `Date` maupun
 * string (`PgTimestamp.mapFromDriverValue`), jadi jalur Drizzle tetap
 * aman dan tidak perlu dipisah ke koneksi sendiri (hemat kuota
 * koneksi Supabase Free).
 */
const DATE_PARSER_OIDS = [
  "1184",
  "1082",
  "1083",
  "1114",
  "1182",
  "1185",
  "1115",
  "1231",
] as const;

type ParserMap = Record<string, unknown>;

function snapshotDateParsers(client: SqlClient): ParserMap {
  const parsers = client.options.parsers as unknown as ParserMap;
  const snapshot: ParserMap = {};

  for (const oid of DATE_PARSER_OIDS) {
    const parser = parsers[oid];
    if (typeof parser === "function") snapshot[oid] = parser;
  }

  return snapshot;
}

function restoreDateParsers(client: SqlClient, snapshot: ParserMap): void {
  const parsers = client.options.parsers as unknown as ParserMap;

  for (const [oid, parser] of Object.entries(snapshot)) {
    parsers[oid] = parser;
  }
}

/**
 * Deteksi client yang parser-nya sudah "diracuni" oleh Drizzle.
 *
 * Pada client yang masih utuh, parser OID 1184 (`parseTimestamptz`)
 * BERBEDA dari parser OID 1114/1082 (`parseDate`). Setelah Drizzle
 * menimpanya, ketiganya menunjuk fungsi transparan yang sama.
 */
function isParserPoisoned(client: SqlClient): boolean {
  const parsers = client.options.parsers as unknown as ParserMap;
  const p1184 = parsers["1184"];

  return (
    typeof p1184 === "function" &&
    p1184 === parsers["1114"] &&
    p1184 === parsers["1082"]
  );
}

/**
 * Buat instance Drizzle untuk client postgres yang sudah ada.
 *
 * Ditempatkan sebagai fungsi terpisah (bukan inline di `getDb()`) supaya
 * bisa diuji tanpa koneksi database: `tests/db-parser.test.ts`
 * memverifikasi parser tanggal/waktu milik client dipulihkan setelah
 * Drizzle menimpanya (EXEC-016).
 */
export function createDrizzleClient(
  client: SqlClient,
): PostgresJsDatabase<typeof schema> {
  // Snapshot WAJIB diambil SEBELUM `drizzle()` dipanggil.
  const snapshot = snapshotDateParsers(client);
  const database = drizzle(client, { schema });

  // `drizzle()` baru saja menimpa parser tanggal/waktu milik client.
  // Pasang kembali parser asli supaya query raw SQL (`sql.unsafe`) juga
  // mengembalikan objek `Date` (EXEC-016).
  restoreDateParsers(client, snapshot);

  return database;
}

function isSupabaseHost(url: string): boolean {
  return /supabase\.(co|com|in|net)/i.test(url) || url.includes(".pooler.");
}

function buildConnectionOptions(url: string): postgres.Options {
  const options: postgres.Options = {
    // 5 koneksi per instance Vercel. Naikkan hanya bila kuota DB allows.
    max: 5,
    // 300 detik, bukan 20. Koneksi idle 20 detik membuat query berikutnya
    // membayar handshake Supavisor lagi (~1.602 ms terukur). Dengan 300
    // detik, query pertama setelah gap idle 25 detik hanya 329 ms
    // (EXEC-016).
    idle_timeout: 300,
    connect_timeout: 10,
    // WAJIB false untuk Supabase Pooler (transaction mode / PgBouncer).
    prepare: false,
  };

  if (isSupabaseHost(url) && !url.includes("sslmode=")) {
    options.ssl = "require";
  }

  return options;
}

const globalForDb = globalThis as unknown as {
  __interviuSql?: SqlClient;
};

let sqlInstance: SqlClient | null = null;
let dbInstance: PostgresJsDatabase<typeof schema> | null = null;

/**
 * Klien Postgres singleton (dibuat lazy).
 *
 * Jangan membuat koneksi per-request: pada serverless setiap instance
 * memiliki batas koneksi, dan Supabase Free hanya mengizinkan jumlah
 * koneksi tertentu. Cache di globalThis mencegah koneksi baru setiap
 * hot-reload saat development.
 */
function getSql(): SqlClient {
  if (sqlInstance) return sqlInstance;

  const url = env.DATABASE_URL;

  // Klien warisan (dibuat versi lama, sebelum fix EXEC-016) sudah ditimpa
  // parser-nya oleh Drizzle tanpa pernah dipulihkan. Parser asli tidak
  // bisa dikembalikan dari client itu -> buat klien baru.
  if (globalForDb.__interviuSql && isParserPoisoned(globalForDb.__interviuSql)) {
    void globalForDb.__interviuSql.end({ timeout: 1 }).catch(() => {});
    globalForDb.__interviuSql = undefined;
  }

  const client =
    globalForDb.__interviuSql ??
    postgres(url, buildConnectionOptions(url));

  if (env.NODE_ENV !== "production") {
    globalForDb.__interviuSql = client;
  }

  sqlInstance = client;
  return client;
}

function getDb(): PostgresJsDatabase<typeof schema> {
  if (!dbInstance) {
    dbInstance = createDrizzleClient(getSql());
  }
  return dbInstance;
}

/**
 * Klien Drizzle.
 *
 * Dibungkus proxy supaya import modul ini TIDAK membuka koneksi dan TIDAK
 * memaksa env var tersedia: `next build` mengimpor modul route tanpa
 * environment runtime. Klien asli baru dibuat saat pertama kali dipakai.
 */
export const db: PostgresJsDatabase<typeof schema> = new Proxy(
  {} as PostgresJsDatabase<typeof schema>,
  {
    get(_target, prop, receiver) {
      return Reflect.get(getDb(), prop, receiver);
    },
    has(_target, prop) {
      return Reflect.has(getDb(), prop);
    },
    ownKeys() {
      return Reflect.ownKeys(getDb());
    },
    getOwnPropertyDescriptor(_target, prop) {
      return Reflect.getOwnPropertyDescriptor(getDb(), prop);
    },
  },
);

/**
 * Klien Postgres mentah (untuk query di luar Drizzle).
 *
 * Proxy lazy dengan bentuk yang sama seperti klien aslinya, supaya
 * `sql.unsafe(...)` tetap bisa dipakai tanpa eagerly membuat koneksi.
 */
export const sql: SqlClient = new Proxy({} as SqlClient, {
  get(_target, prop, receiver) {
    return Reflect.get(getSql(), prop, receiver);
  },
  has(_target, prop) {
    return Reflect.has(getSql(), prop);
  },
  ownKeys() {
    return Reflect.ownKeys(getSql());
  },
  getOwnPropertyDescriptor(_target, prop) {
    return Reflect.getOwnPropertyDescriptor(getSql(), prop);
  },
});

export { schema };
