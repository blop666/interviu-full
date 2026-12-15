import { z } from "zod";

import type { DeliveryTone } from "@/types/interview";

export const TOTAL_TURNS = 6;
export const ANSWER_TEXT_MIN = 1;
export const ANSWER_TEXT_MAX = 4000;
export const SHORT_ANSWER_THRESHOLD = 80;
export const QUESTION_TEXT_MAX = 600;
export const DECISION_NOTE_MAX = 500;

export const DELIVERY_TONES = [
  "warm",
  "neutral",
  "probing",
  "closing",
] as const;

/**
 * Normalisasi nada pertanyaan dari LLM.
 *
 * Nilai di luar enum -> "neutral" (BR-INT-007). Normalisasi dilakukan DI
 * KODE, bukan diserahkan ke model (CP-02).
 */
export function normalizeTone(value: unknown): DeliveryTone {
  if (typeof value !== "string") return "neutral";
  const key = value.trim().toLowerCase();
  return (DELIVERY_TONES as readonly string[]).includes(key)
    ? (key as DeliveryTone)
    : "neutral";
}

export const submitAnswerSchema = z.object({
  answerText: z
    .string()
    .trim()
    .min(ANSWER_TEXT_MIN, "Jawaban tidak boleh kosong.")
    .max(ANSWER_TEXT_MAX, `Jawaban maksimal ${ANSWER_TEXT_MAX} karakter.`),
  inputMode: z.enum(["text", "voice"]).default("text"),
  idempotencyKey: z
    .string()
    .uuid("idempotencyKey harus berupa UUID yang valid."),
});

export const turnNumberSchema = z.coerce
  .number()
  .int("Nomor giliran tidak valid.")
  .min(1, "Nomor giliran minimal 1.")
  .max(TOTAL_TURNS, `Nomor giliran maksimal ${TOTAL_TURNS}.`);

export const stopSessionSchema = z.object({
  reason: z.string().trim().max(200).optional(),
});

export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;

/** Skema keluaran LLM untuk satu pertanyaan interviewer. */
export const questionGenerationSchema = z.object({
  questionText: z
    .string()
    .trim()
    .min(1, "Pertanyaan wajib diisi.")
    .max(QUESTION_TEXT_MAX),
  tone: z.string().trim().max(30).default("neutral"),
  decisionNote: z
    .string()
    .trim()
    .min(1, "Catatan keputusan wajib diisi.")
    .max(DECISION_NOTE_MAX),
  isFollowUp: z.boolean().default(false),
});

export type QuestionGeneration = z.infer<typeof questionGenerationSchema>;

/** Skema keluaran LLM untuk kerangka jawaban (mode latihan). */
export const hintGenerationSchema = z.object({
  bulletPoints: z
    .array(z.string().trim().min(1).max(240))
    .min(1, "Kerangka jawaban tidak boleh kosong.")
    .max(6),
  basedOnFacts: z.array(z.string().trim().min(1).max(240)).max(8).default([]),
});

export type HintGeneration = z.infer<typeof hintGenerationSchema>;
