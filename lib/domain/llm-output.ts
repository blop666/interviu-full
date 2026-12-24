import { z } from "zod";

/**
 * Skema keluaran LLM yang TOLERAN terhadap kelebihan panjang/jumlah.
 *
 * Latar (EXEC-018): skema keluaran model sebelumnya memakai `.max()` dan
 * `.max(n)` yang keras. Satu kalimat yang sedikit terlalu panjang (mis.
 * `decisionTrace.rationaleId` 812 karakter) membuat SELURUH keluaran
 * ditolak dengan `SCHEMA_MISMATCH`, lalu gateway mencoba model lagi.
 * Akibatnya satu keluaran yang sedikit meleset berubah jadi dua panggilan
 * LLM, dan latency naik dari ~20 detik ke ~50 detik.
 *
 * Aturan baru untuk skema keluaran LLM:
 * - Kelebihan PANJANG dipotong, bukan ditolak.
 * - Kelebihan JUMLAH dipotong, bukan ditolak.
 * - Nilai yang TIDAK bisa dinormalisasi (mis. skor aspek bukan angka)
 *   tetap ditolak - lebih baik satu percobaan ulang daripada menyimpan
 *   angka karangan.
 *
 * Semua nilai yang dipotong tetap dinormalisasi ulang di kode
 * (`sanitizeDecisionTrace`, `sanitizeMatchSummary`, `sanitizeIndonesianText`,
 * `scaleAspect`) sehingga isi akhirnya tetap konsisten dengan aturan proyek:
 * skor dihitung di kode, koreksi wajib verifikasi kutipan.
 */

/**
 * String keluaran LLM: panjang maksimal, bukan batas keras.
 *
 * `min` tetap ditegakkan (string wajib isi memang tidak punya makna),
 * tetapi string yang melebihi `max` dipotong diam-diam.
 */
export function llmText(
  max: number,
  options?: { min?: number; message?: string },
) {
  let schema = z.string().trim();

  if (options?.min !== undefined) {
    schema = schema.min(options.min, options.message ?? "Isian wajib diisi.");
  }

  return schema.transform((value) => value.slice(0, max));
}

/**
 * Daftar string keluaran LLM: jumlah dan panjang dipotong, bukan ditolak.
 *
 * Butir kosong TIDAK dibuang di sini - pentabonya tetap diurus sanitizer
 * domain (contoh: `sanitizeDecisionTrace`) supaya aturan "sumber kebenaran
 * satu" tetap berlaku.
 */
export function llmTextList(
  maxItems: number,
  maxLength: number,
  options?: { min?: number; message?: string },
) {
  let schema = z.array(llmText(maxLength));

  if (options?.min !== undefined) {
    schema = schema.min(options.min, options.message ?? "Daftar wajib diisi.");
  }

  return schema.transform((items) => items.slice(0, maxItems));
}
