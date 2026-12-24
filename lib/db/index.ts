import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/lib/env";
import * as schema from "@/lib/db/schema";

type SqlClient = ReturnType<typeof postgres>;

function isSupabaseHost(url: string): boolean {
  return /supabase\.(co|com|in|net)/i.test(url) || url.includes(".pooler.");
}

function buildConnectionOptions(url: string): postgres.Options {
  const options: postgres.Options = {
    // 5 koneksi per instance Vercel. Naikkan hanya bila kuota DB allows.
    max: 5,
    idle_timeout: 20,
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
    dbInstance = drizzle(getSql(), { schema });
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
