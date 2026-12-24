import { z } from "zod";

import { llmText } from "@/lib/domain/llm-output";
import type { AspectDTO } from "@/types/evaluation";

/** Skor mentah per aspek dari LLM: 1..5. Skor akhir 0..100 dihitung di kode. */
export const RAW_SCORE_MIN = 1;
export const RAW_SCORE_MAX = 5;

/** Batas realistis panjang kutipan koreksi (kolom DB = `text`). */
export const QUOTE_MAX = 1000;

/** Jumlah koreksi maksimum per jawaban (dipakai juga oleh prompt). */
export const MAX_CORRECTIONS = 8;

export const CONTENT_ASPECT_KEYS = [
  "relevance",
  "depth",
  "structure",
  "evidence",
] as const;

export const LANGUAGE_ASPECT_KEYS = [
  "grammar",
  "vocabulary",
  "naturalness",
  "etiquette",
] as const;

export const CONTENT_ASPECT_LABELS: Record<
  (typeof CONTENT_ASPECT_KEYS)[number],
  string
> = {
  relevance: "Relevansi",
  depth: "Kedalaman",
  structure: "Struktur",
  evidence: "Bukti Nyata",
};

export const LANGUAGE_ASPECT_LABELS: Record<
  (typeof LANGUAGE_ASPECT_KEYS)[number],
  string
> = {
  grammar: "Tata Bahasa",
  vocabulary: "Kosakata",
  naturalness: "Kewajaran",
  etiquette: "Etiket",
};

export const CORRECTION_CATEGORIES = [
  "grammar",
  "vocabulary",
  "naturalness",
  "etiquette",
  "register",
] as const;

export type CorrectionCategory = (typeof CORRECTION_CATEGORIES)[number];

/**
 * Skor mentah per aspek: dinormalisasi DI KODE, bukan diserahkan mentah ke
 * skema.
 *
 * Model kadang menulis `0`, `6`, `"4"`, atau `4.5`. Semuanya punya
 * maksud yang jelas (skor 1..5), jadi nilainya dinormalisasi di sini:
 * angka di luar rentang dijepit ke batas terdekat, string angka
 * diubah jadi angka. Ini persis apa yang sudah dilakukan `scaleAspect`
 * di hilir, jadi SKOR AKHIR tidak berubah - yang berubah hanya bahwa
 * seluruh evaluasi tidak dibuang gara-gara satu angka meleset (EXEC-018).
 *
 * Nilai yang bukan angka sama sekali tetap ditolak Zod: lebih baik satu
 * percobaan ulang daripada menyimpan angka karangan.
 */
const clampRawScore = (value: unknown): unknown => {
  const numeric = typeof value === "string" ? Number(value) : value;

  if (typeof numeric !== "number" || !Number.isFinite(numeric)) {
    return value;
  }

  return Math.min(RAW_SCORE_MAX, Math.max(RAW_SCORE_MIN, numeric));
};

const rawScore = z.preprocess(
  clampRawScore,
  z
    .number()
    .min(RAW_SCORE_MIN, "Skor aspek minimal 1.")
    .max(RAW_SCORE_MAX, "Skor aspek maksimal 5."),
);

const normalizeContentPayload = (raw: unknown): unknown => {
  if (typeof raw === "object" && raw !== null) {
    const obj = raw as Record<string, unknown>;
    if (!obj.aspects && ("relevance" in obj || "depth" in obj)) {
      return {
        aspects: {
          relevance: obj.relevance,
          depth: obj.depth,
          structure: obj.structure,
          evidence: obj.evidence,
        },
        feedback: typeof obj.feedback === "string" && obj.feedback.trim().length > 0
          ? obj.feedback
          : "Jawaban sudah dievaluasi.",
      };
    }
  }
  return raw;
};

/** Skema keluaran Evaluator Isi. */
export const contentEvaluationSchema = z.preprocess(
  normalizeContentPayload,
  z.object({
    aspects: z.object({
      relevance: rawScore,
      depth: rawScore,
      structure: rawScore,
      evidence: rawScore,
    }),
    feedback: llmText(1000, {
      min: 1,
      message: "Umpan balik isi wajib diisi.",
    }),
  }),
);

export type ContentEvaluationOutput = z.infer<typeof contentEvaluationSchema>;

const normalizeLanguagePayload = (raw: unknown): unknown => {
  if (typeof raw === "object" && raw !== null) {
    const obj = raw as Record<string, unknown>;
    if (!obj.aspects && ("grammar" in obj || "vocabulary" in obj)) {
      return {
        ...obj,
        aspects: {
          grammar: obj.grammar,
          vocabulary: obj.vocabulary,
          naturalness: obj.naturalness,
          etiquette: obj.etiquette,
        },
      };
    }
  }
  return raw;
};

/** Skema keluaran Evaluator Bahasa. */
export const languageEvaluationSchema = z.preprocess(
  normalizeLanguagePayload,
  z.object({
    aspects: z.object({
      grammar: rawScore,
      vocabulary: rawScore,
      naturalness: rawScore,
      etiquette: rawScore,
    }),
    corrections: z
      .array(
        z.object({
          category: z.enum(CORRECTION_CATEGORIES),
          // Kutipan TIDAK dipotong pendek: kutipan panjang masih boleh
          // diverifikasi terhadap teks jawaban asli (BR-EVAL-004). Yang
          // dipotong hanyalah kalau melebihi batas realistis - kolom DB
          // bertipe `text` tanpa batas panjang.
          originalQuote: llmText(QUOTE_MAX, {
            min: 1,
            message: "Kutipan asli wajib diisi.",
          }),
          suggestedFix: llmText(400, {
            min: 1,
            message: "Saran perbaikan wajib diisi.",
          }),
          explanationId: llmText(600, {
            min: 1,
            message: "Penjelasan wajib diisi.",
          }),
        }),
      )
      .transform((corrections) => corrections.slice(0, MAX_CORRECTIONS))
      .default([]),
  }),
);

export type LanguageEvaluationOutput = z.infer<
  typeof languageEvaluationSchema
>;

export function toAspectDtos(
  aspects: Record<string, number>,
  labels: Record<string, string>,
): AspectDTO[] {
  return Object.entries(aspects).map(([key, score]) => ({
    key,
    label: labels[key] ?? key,
    score,
  }));
}
