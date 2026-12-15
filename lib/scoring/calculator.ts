import { RAW_SCORE_MAX, RAW_SCORE_MIN } from "@/lib/domain/evaluation";

/**
 * Pemetaan skor mentah LLM (1..5) ke skala 0..100.
 *
 * Skor TIDAK PERNAH datang dari LLM sebagai angka akhir (BR-EVAL-002,
 * CP-02). Model hanya memberi nilai per aspek 1..5; kode yang
 * menjumlahkan, memotong, dan memetakan ke skala 0..100.
 */
export function scaleRawScore(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  const clamped = Math.min(RAW_SCORE_MAX, Math.max(RAW_SCORE_MIN, raw));
  return Math.round((clamped / RAW_SCORE_MAX) * 100);
}

/**
 * Skor akhir satu jalur evaluasi dari rata-rata aspek yang sudah diskalakan.
 *
 * Aspek yang tidak ada (atau bukan angka) diabaikan. Hasil akhir dibulatkan
 * ke bilangan bulat dan dijaga berada di rentang 0..100.
 */
export function computeAspectScore(aspects: Record<string, number>): number {
  const values = Object.values(aspects ?? {})
    .map((value) => (typeof value === "number" ? value : Number.NaN))
    .filter((value) => Number.isFinite(value));

  if (values.length === 0) return 0;

  const scaled = values.map(scaleRawScore);
  const average = scaled.reduce((sum, value) => sum + value, 0) / scaled.length;

  return Math.min(100, Math.max(0, Math.round(average)));
}

export type WeightedScoreInput = {
  /** Skor 0..100 untuk satu giliran. */
  score: number;
  /** Bobot topik 0..1 (dari TOPIC_WEIGHTS). */
  weight: number;
};

/**
 * Skor sesi berbobot topik.
 *
 * Rumus: SUM(score_i * weight_i) / SUM(weight_i).
 *
 * Pembagi `SUM(weight_i)` otomatis menangani sesi parsial: bobot hanya
 * dijumlahkan untuk giliran yang TERJAWAB, sehingga hasilnya setara dengan
 * normalisasi `weight_i / sum_answered_weights` (BR-REP-002).
 */
export function computeWeightedSessionScore(
  entries: WeightedScoreInput[],
): number {
  const usable = entries.filter(
    (entry) =>
      Number.isFinite(entry.score) &&
      Number.isFinite(entry.weight) &&
      entry.weight > 0,
  );

  if (usable.length === 0) return 0;

  const weighted = usable.reduce(
    (sum, entry) => sum + entry.score * entry.weight,
    0,
  );
  const totalWeight = usable.reduce((sum, entry) => sum + entry.weight, 0);

  if (totalWeight <= 0) return 0;

  return Math.min(100, Math.max(0, Math.round(weighted / totalWeight)));
}

/** Gabungan dua jalur (Isi + Bahasa) dengan bobot sama. */
export function combineScores(
  contentScore: number,
  languageScore: number,
): number {
  const content = Math.min(100, Math.max(0, Math.round(contentScore)));
  const language = Math.min(100, Math.max(0, Math.round(languageScore)));
  return Math.round((content + language) / 2);
}
