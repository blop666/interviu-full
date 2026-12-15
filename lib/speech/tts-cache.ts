import { createHash } from "node:crypto";

import type { TtsPurpose } from "@/types/speech";

/**
 * Cache hasil sintesis suara di memori server.
 *
 * Tujuan:
 * 1. Menghemat kuota penyedia (Azure F0 hanya 5 jam/bulan).
 * 2. Membuat "Dengar contoh" terasa instan saat user menekan ulang.
 *
 * Sifat cache:
 * - **Per pengguna** (kunci memuat `userId`) supaya audio milik satu
 *   user tidak pernah dipakai untuk user lain.
 * - **Bertahan 1 jam** (sama dengan `Cache-Control: private, max-age=3600`).
 * - **Hanya di memori**: restart server menghapus cache. Tidak ada
 *   berkas audio yang ditulis ke disk (BR-SPCH-004).
 */

const TTL_MS = 60 * 60 * 1000;
const MAX_ENTRIES = 200;

export type TtsCacheEntry = {
  audio: Uint8Array;
  contentType: string;
  durationSeconds: number;
  provider: string;
  expiresAt: number;
};

const store = new Map<string, TtsCacheEntry>();

export type TtsCacheStats = {
  hits: number;
  misses: number;
  size: number;
};

const stats: TtsCacheStats = { hits: 0, misses: 0, size: 0 };

/**
 * Kunci cache.
 *
 * Teks di-hash (bukan disimpan mentah) supaya kunci tetap pendek dan
 * tidak membocorkan isi jawaban user ke log.
 */
export function ttsCacheKey(params: {
  userId: string;
  text: string;
  targetLang: string;
  purpose: TtsPurpose;
}): string {
  const digest = createHash("sha256")
    .update(params.text, "utf8")
    .digest("hex")
    .slice(0, 32);
  return `${params.userId}|${params.purpose}|${params.targetLang}|${digest}`;
}

function purgeExpired(now: number): void {
  for (const [key, entry] of store) {
    if (entry.expiresAt <= now) {
      store.delete(key);
    }
  }
}

/** Ambil hasil sintesis dari cache. `null` bila belum ada / kedaluwarsa. */
export function readTtsCache(key: string): TtsCacheEntry | null {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry) {
    stats.misses += 1;
    return null;
  }

  if (entry.expiresAt <= now) {
    store.delete(key);
    stats.misses += 1;
    return null;
  }

  stats.hits += 1;
  return entry;
}

/** Simpan hasil sintesis ke cache. */
export function writeTtsCache(key: string, entry: Omit<TtsCacheEntry, "expiresAt">): void {
  const now = Date.now();
  purgeExpired(now);

  if (store.size >= MAX_ENTRIES) {
    // Buang entri terlama dulu (Map mempertahankan urutan insertion).
    const oldest = store.keys().next();
    if (!oldest.done) {
      store.delete(oldest.value);
    }
  }

  store.set(key, { ...entry, expiresAt: now + TTL_MS });
  stats.size = store.size;
}

export function ttsCacheStats(): TtsCacheStats {
  return { ...stats, size: store.size };
}

/** Kosongkan cache (dipakai pengujian). */
export function clearTtsCache(): void {
  store.clear();
  stats.hits = 0;
  stats.misses = 0;
  stats.size = 0;
}
