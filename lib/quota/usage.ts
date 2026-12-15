import { sql, type SQL } from "drizzle-orm";

import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { HttpError } from "@/lib/http";
import { getWibDateKey } from "@/lib/time";

const GLOBAL_SCOPE_KEY = "global";

export type QuotaColumn =
  | "sessions_count"
  | "ai_calls_count"
  | "tokens_count"
  | "speech_seconds";

/**
 * Bangun SQL inkremen kuota.
 *
 * PERINGATAN: semua parameter numerik WAJIB diberi cast `::int`.
 *
 * Driver postgres-js mengirim angka sebagai parameter PostgreSQL "untyped"
 * (OID 0). Tanpa cast, PostgreSQL menyelesaikan perbandingan dua parameter
 * untyped sebagai perbandingan **teks**, bukan numerik:
 *
 *   SELECT $1 <= $2          -- $1=11, $2=10000000 -> false  ("11" > "10000000" leksikografis)
 *   SELECT $1::int <= $2::int -- -> true
 *
 * Akibatnya kuota "selesai" ditolak jauh sebelum batasnya tercapai, dan
 * beberapa nilai justru lolos. Lihat `tests/quota-sql.test.ts`.
 */
export function buildQuotaIncrementSql(params: {
  scopeKey: string;
  userId: string | null;
  column: QuotaColumn;
  dateWib: string;
  amount: number;
  limit: number;
}): SQL {
  const { scopeKey, userId, column, dateWib, amount, limit } = params;

  return sql`
    INSERT INTO usage_counters
      (id, user_id, scope_key, date_wib, ${sql.raw(column)}, updated_at)
    SELECT
      gen_random_uuid(), ${userId}, ${scopeKey}, ${dateWib}, ${amount}::int, now()
    WHERE ${amount}::int <= ${limit}::int
    ON CONFLICT (scope_key, date_wib)
    DO UPDATE
      SET ${sql.raw(column)} = usage_counters.${sql.raw(column)} + ${amount}::int,
          updated_at = now()
      WHERE usage_counters.${sql.raw(column)} + ${amount}::int <= ${limit}::int
    RETURNING ${sql.raw(column)} AS value
  `;
}

/**
 * Naikkan satu penghitung kuota secara atomik.
 *
 * Mengembalikan nilai counter SETELAH inkremen, atau `0` bila kuota
 * sudah habis (INSERT dan DO UPDATE sama-sama punya kondisi batas).
 *
 * Dipakai juga oleh kuota suara (`lib/speech/quota.ts`) supaya seluruh
 * penghitung memakai satu pola SQL yang sama - termasuk cast `::int`
 * yang wajib untuk driver postgres-js.
 */
export async function incrementUsageCounter(params: {
  scopeKey: string;
  userId: string | null;
  column: QuotaColumn;
  amount: number;
  limit: number;
  /** Bucket tanggal (WIB). Default: hari ini (`YYYY-MM-DD`). */
  dateWib?: string;
}): Promise<number> {
  const { scopeKey, userId, column, amount, limit } = params;
  const dateWib = params.dateWib ?? getWibDateKey();

  const rows = await db.execute<{ value: number }>(
    buildQuotaIncrementSql({
      scopeKey,
      userId,
      column,
      dateWib,
      amount,
      limit,
    }),
  );

  const row = Array.isArray(rows) ? rows[0] : undefined;
  return row?.value ?? 0;
}

export async function consumeSessionQuota(userId: string): Promise<number> {
  const limit = env.QUOTA_SESSIONS_PER_DAY;
  const used = await incrementUsageCounter({
    scopeKey: userId,
    userId,
    column: "sessions_count",
    amount: 1,
    limit,
  });

  if (used === 0) {
    throw new HttpError(
      "QUOTA_EXCEEDED",
      "Batas sesi harian sudah tercapai. Batas usage direset pukul 00:00 WIB.",
    );
  }

  return used;
}

export async function consumeAiCallQuota(userId: string): Promise<number> {
  const limit = env.QUOTA_AI_CALLS_PER_DAY;
  const used = await incrementUsageCounter({
    scopeKey: userId,
    userId,
    column: "ai_calls_count",
    amount: 1,
    limit,
  });

  if (used === 0) {
    throw new HttpError(
      "QUOTA_EXCEEDED",
      "Batas pemakaian AI harian sudah tercapai. Batas usage direset pukul 00:00 WIB.",
    );
  }

  return used;
}

/** Batas token global lintas pengguna (BR-OPS-001). */
export async function consumeGlobalTokens(tokens: number): Promise<void> {
  if (tokens <= 0) return;

  const limit = env.QUOTA_GLOBAL_TOKENS_PER_DAY;
  const used = await incrementUsageCounter({
    scopeKey: GLOBAL_SCOPE_KEY,
    userId: null,
    column: "tokens_count",
    amount: tokens,
    limit,
  });

  if (used === 0) {
    throw new HttpError(
      "QUOTA_EXCEEDED",
      "Batas pemakaian AI harian untuk seluruh pengguna sudah tercapai. Coba lagi besok atau gunakan Sesi Contoh.",
    );
  }
}

export type UsageSummary = {
  dateWib: string;
  sessionsUsed: number;
  sessionsLimit: number;
  aiCallsUsed: number;
  aiCallsLimit: number;
  /** Detik audio suara yang terpakai hari ini (Batch 3). */
  speechSecondsUsed: number;
  speechSecondsLimit: number;
  demoOnly: boolean;
};

export async function getUsageSummary(userId: string): Promise<UsageSummary> {
  const dateWib = getWibDateKey();
  const rows = await db.execute<{
    sessions_count: number;
    ai_calls_count: number;
    speech_seconds: number;
  }>(sql`
    SELECT
      COALESCE(sessions_count, 0) AS sessions_count,
      COALESCE(ai_calls_count, 0) AS ai_calls_count,
      COALESCE(speech_seconds, 0) AS speech_seconds
    FROM usage_counters
    WHERE scope_key = ${userId} AND date_wib = ${dateWib}
  `);

  const row = Array.isArray(rows) ? rows[0] : undefined;

  return {
    dateWib,
    sessionsUsed: row?.sessions_count ?? 0,
    sessionsLimit: env.QUOTA_SESSIONS_PER_DAY,
    aiCallsUsed: row?.ai_calls_count ?? 0,
    aiCallsLimit: env.QUOTA_AI_CALLS_PER_DAY,
    speechSecondsUsed: row?.speech_seconds ?? 0,
    speechSecondsLimit: env.QUOTA_USER_SPEECH_SECONDS_PER_DAY,
    demoOnly: env.DEMO_ONLY,
  };
}
