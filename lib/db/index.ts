import { drizzle } from "drizzle-orm/postgres-js";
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

/**
 * Klien Postgres singleton.
 *
 * Jangan membuat koneksi per-request: pada serverless setiap instance
 * memiliki batas koneksi, dan Supabase Free hanya mengizinkan jumlah
 * koneksi tertentu. Cache di globalThis mencegah koneksi baru setiap
 * hot-reload saat development.
 */
const sql =
  globalForDb.__interviuSql ??
  postgres(env.DATABASE_URL, buildConnectionOptions(env.DATABASE_URL));

if (env.NODE_ENV !== "production") {
  globalForDb.__interviuSql = sql;
}

export const db = drizzle(sql, { schema });
export { sql };
export { schema };
