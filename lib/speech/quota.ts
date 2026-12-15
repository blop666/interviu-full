import { sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { HttpError } from "@/lib/http";
import { incrementUsageCounter } from "@/lib/quota/usage";
import { getWibDateKey, getWibMonthKey } from "@/lib/time";

/** Bucket kuota global harian (detik audio). */
const GLOBAL_DAILY_SCOPE = "global:speech:daily";

/** Bucket kuota global bulanan (detik audio). */
const GLOBAL_MONTHLY_SCOPE = "global:speech:monthly";

export type SpeechQuotaLimits = {
  /** Batas detik audio per pengguna per hari. */
  userDaily: number;
  /** Batas detik audio seluruh pengguna per hari. */
  globalDaily: number;
  /** Batas detik audio seluruh pengguna per bulan. */
  globalMonthly: number;
};

export function defaultSpeechQuotaLimits(): SpeechQuotaLimits {
  return {
    userDaily: env.QUOTA_USER_SPEECH_SECONDS_PER_DAY,
    globalDaily: env.QUOTA_GLOBAL_SPEECH_SECONDS_PER_DAY,
    globalMonthly: env.QUOTA_SPEECH_SECONDS_PER_MONTH,
  };
}

export type SpeechQuotaResult = {
  userDailyUsed: number;
  globalDailyUsed: number;
  globalMonthlyUsed: number;
  chargedSeconds: number;
};

/**
 * Catat pemakaian suara (detik audio) pada tiga bucket.
 *
 * - **Per pengguna per hari** - supaya satu akun menghabiskan seluruh
 *   kuota global harian penyedia (Groq free tier).
 * - **Global per hari** - mencerminkan kuota free tier penyedia
 *   (Groq: 8 jam audio/hari).
 * - **Global per bulan** - mencerminkan kuota bulanan penyedia
 *   (Azure F0: 5 jam/bulan).
 *
 * Durasi yang dihitung berasal dari angka yang dilaporkan penyedia
 * (atau perkiraan bitrate server), sehingga server tidak perlu membaca
 * ulang berkas audio.
 */
export async function consumeSpeechQuota(params: {
  userId: string;
  seconds: number;
  limits?: Partial<SpeechQuotaLimits>;
}): Promise<SpeechQuotaResult> {
  const seconds = Math.max(0, Math.round(params.seconds));
  if (seconds === 0) {
    return {
      userDailyUsed: 0,
      globalDailyUsed: 0,
      globalMonthlyUsed: 0,
      chargedSeconds: 0,
    };
  }

  const limits = { ...defaultSpeechQuotaLimits(), ...params.limits };
  const dateWib = getWibDateKey();
  const monthWib = getWibMonthKey();

  const userDailyUsed = await incrementUsageCounter({
    scopeKey: params.userId,
    userId: params.userId,
    column: "speech_seconds",
    amount: seconds,
    limit: limits.userDaily,
    dateWib,
  });

  if (userDailyUsed === 0) {
    throw new HttpError(
      "QUOTA_EXCEEDED",
      "Batas pemakaian suara harian kamu sudah tercapai. Lanjutkan wawancara dengan mode teks.",
    );
  }

  const globalDailyUsed = await incrementUsageCounter({
    scopeKey: GLOBAL_DAILY_SCOPE,
    userId: null,
    column: "speech_seconds",
    amount: seconds,
    limit: limits.globalDaily,
    dateWib,
  });

  if (globalDailyUsed === 0) {
    throw new HttpError(
      "QUOTA_EXCEEDED",
      "Batas pemakaian suara harian untuk seluruh pengguna sudah tercapai. Lanjutkan dengan mode teks.",
    );
  }

  const globalMonthlyUsed = await incrementUsageCounter({
    scopeKey: GLOBAL_MONTHLY_SCOPE,
    userId: null,
    column: "speech_seconds",
    amount: seconds,
    limit: limits.globalMonthly,
    dateWib: monthWib,
  });

  if (globalMonthlyUsed === 0) {
    throw new HttpError(
      "QUOTA_EXCEEDED",
      "Batas pemakaian suara bulanan sudah tercapai. Lanjutkan dengan mode teks.",
    );
  }

  return {
    userDailyUsed,
    globalDailyUsed,
    globalMonthlyUsed,
    chargedSeconds: seconds,
  };
}

/** Baca state bucket kuota suara tanpa mengubahnya (dipakai gate & FE). */
export async function getSpeechQuotaState(params: {
  userId: string;
  limits?: Partial<SpeechQuotaLimits>;
}): Promise<{
  userDailyUsed: number;
  globalDailyUsed: number;
  globalMonthlyUsed: number;
  limits: SpeechQuotaLimits;
}> {
  const limits = { ...defaultSpeechQuotaLimits(), ...params.limits };
  const dateWib = getWibDateKey();
  const monthWib = getWibMonthKey();

  const rows = await db.execute<{
    scope_key: string;
    date_wib: string;
    speech_seconds: number;
  }>(sql`
    SELECT scope_key, date_wib, speech_seconds
    FROM usage_counters
    WHERE (scope_key = ${params.userId} AND date_wib = ${dateWib})
       OR (scope_key = ${GLOBAL_DAILY_SCOPE} AND date_wib = ${dateWib})
       OR (scope_key = ${GLOBAL_MONTHLY_SCOPE} AND date_wib = ${monthWib})
  `);

  const list = Array.isArray(rows) ? rows : [];
  const pick = (scopeKey: string, key: string): number =>
    list.find((row) => row.scope_key === scopeKey && row.date_wib === key)
      ?.speech_seconds ?? 0;

  return {
    userDailyUsed: pick(params.userId, dateWib),
    globalDailyUsed: pick(GLOBAL_DAILY_SCOPE, dateWib),
    globalMonthlyUsed: pick(GLOBAL_MONTHLY_SCOPE, monthWib),
    limits,
  };
}

/**
 * Periksa kuota suara **sebelum** memanggil penyedia.
 *
 * Tujuannya supaya kuota yang sudah habis ditolak tanpa memanggil
 * penyedia (hemat kuota penyedia dan lebih cepat untuk user).
 *
 * Pengecekan ini bersifat "perkiraan" - antara pemeriksaan dan pencatatan
 * masih ada kemungkinan balapan dengan pengguna lain, jadi pencatatan
 * tetap memakai jalur atomik `consumeSpeechQuota`.
 */
export async function assertSpeechQuotaAvailable(params: {
  userId: string;
  limits?: Partial<SpeechQuotaLimits>;
}): Promise<void> {
  const state = await getSpeechQuotaState(params);

  if (state.userDailyUsed >= state.limits.userDaily) {
    throw new HttpError(
      "QUOTA_EXCEEDED",
      "Batas pemakaian suara harian kamu sudah tercapai. Lanjutkan wawancara dengan mode teks.",
    );
  }

  if (state.globalDailyUsed >= state.limits.globalDaily) {
    throw new HttpError(
      "QUOTA_EXCEEDED",
      "Batas pemakaian suara harian untuk seluruh pengguna sudah tercapai. Lanjutkan dengan mode teks.",
    );
  }

  if (state.globalMonthlyUsed >= state.limits.globalMonthly) {
    throw new HttpError(
      "QUOTA_EXCEEDED",
      "Batas pemakaian suara bulanan sudah tercapai. Lanjutkan dengan mode teks.",
    );
  }
}
