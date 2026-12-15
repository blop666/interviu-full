import { sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { HttpError } from "@/lib/http";

export type RateLimitOptions = {
  /** Nama bucket, mis. "auth:login:ip:email". */
  key: string;
  /** Maksimal percobaan dalam satu jendela waktu. */
  limit: number;
  /** Panjang jendela waktu dalam milidetik. */
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: Date;
};

/**
 * Rate limit berbasis tabel PostgreSQL.
 *
 * Penyimpanan in-memory tidak konsisten antar instance Vercel
 * (open issue SRS_AUTH_BE §8 #3), sehingga penghitung disimpan di database.
 * Peningkatan counter dilakukan atomik lewat
 * `INSERT ... ON CONFLICT DO UPDATE ... WHERE count < limit`.
 */
export async function consumeRateLimit(
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const { key, limit, windowMs } = options;
  const now = Date.now();
  const windowStart = new Date(Math.floor(now / windowMs) * windowMs);
  const resetAt = new Date(windowStart.getTime() + windowMs);

  if (!env.RATE_LIMIT_ENABLED) {
    return { allowed: true, limit, remaining: limit, resetAt };
  }

  // Objek Date TIDAK bisa dipakai sebagai parameter mentah pada driver
  // postgres-js (hanya lewat column mapper Drizzle yang otomatis jadi ISO
  // string). Karena itu tanggal dikirim sebagai string ISO + cast eksplisit.
  const windowStartIso = windowStart.toISOString();
  const resetAtIso = resetAt.toISOString();

  const rows = await db.execute<{ count: number }>(sql`
    INSERT INTO rate_limit_buckets
      (id, bucket_key, window_start, count, expires_at, updated_at)
    VALUES
      (gen_random_uuid(), ${key}, ${windowStartIso}::timestamptz, 1, ${resetAtIso}::timestamptz, now())
    ON CONFLICT (bucket_key, window_start)
    DO UPDATE
      SET count = rate_limit_buckets.count + 1, updated_at = now()
      WHERE rate_limit_buckets.count < ${limit}::int
    RETURNING count
  `);

  const row = Array.isArray(rows) ? rows[0] : undefined;
  const count = row?.count ?? 0;
  const allowed = count > 0;

  return {
    allowed,
    limit,
    remaining: allowed ? Math.max(0, limit - count) : 0,
    resetAt,
  };
}

/** Versi yang melempar HttpError 429 RATE_LIMITED. */
export async function assertRateLimit(options: RateLimitOptions): Promise<void> {
  const result = await consumeRateLimit(options);

  if (!result.allowed) {
    const minutes = Math.max(
      1,
      Math.ceil((result.resetAt.getTime() - Date.now()) / 60_000),
    );
    throw new HttpError(
      "RATE_LIMITED",
      `Terlalu banyak percobaan. Coba lagi dalam ${minutes} menit.`,
    );
  }
}

/** Hapus bucket yang sudah kedaluwarsa (dipanggil sesekali). */
export async function purgeExpiredRateLimits(): Promise<void> {
  try {
    await db.execute(sql`
      DELETE FROM rate_limit_buckets
      WHERE expires_at < now() - interval '1 day'
    `);
  } catch (error) {
    console.error("[interviu] gagal membersihkan bucket rate limit", {
      reason: error instanceof Error ? error.message : "unknown",
    });
  }
}
