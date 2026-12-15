import { z } from "zod";

import type { AspectDTO } from "@/types/evaluation";

/** Skor mentah per aspek dari LLM: 1..5. Skor akhir 0..100 dihitung di kode. */
export const RAW_SCORE_MIN = 1;
export const RAW_SCORE_MAX = 5;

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

const rawScore = z
  .number()
  .int("Skor aspek harus berupa bilangan bulat.")
  .min(RAW_SCORE_MIN, "Skor aspek minimal 1.")
  .max(RAW_SCORE_MAX, "Skor aspek maksimal 5.");

/** Skema keluaran Evaluator Isi. */
export const contentEvaluationSchema = z.object({
  aspects: z.object({
    relevance: rawScore,
    depth: rawScore,
    structure: rawScore,
    evidence: rawScore,
  }),
  feedback: z
    .string()
    .trim()
    .min(1, "Umpan balik isi wajib diisi.")
    .max(600),
});

export type ContentEvaluationOutput = z.infer<typeof contentEvaluationSchema>;

/** Skema keluaran Evaluator Bahasa. */
export const languageEvaluationSchema = z.object({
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
        originalQuote: z
          .string()
          .trim()
          .min(1, "Kutipan asli wajib diisi.")
          .max(400),
        suggestedFix: z
          .string()
          .trim()
          .min(1, "Saran perbaikan wajib diisi.")
          .max(400),
        explanationId: z
          .string()
          .trim()
          .min(1, "Penjelasan wajib diisi.")
          .max(600),
      }),
    )
    .max(8)
    .default([]),
});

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
