import { z } from "zod";

import { llmText, llmTextList } from "@/lib/domain/llm-output";
import type { DeliveryTone } from "@/types/interview";

export const TOTAL_TURNS = 6;
export const ANSWER_TEXT_MIN = 1;
export const ANSWER_TEXT_MAX = 4000;
export const SHORT_ANSWER_THRESHOLD = 80;
export const QUESTION_TEXT_MAX = 600;
export const DECISION_NOTE_MAX = 500;
export const HINT_BULLET_MAX = 6;
export const HINT_FACT_MAX = 8;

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

/** Revisi jawaban yang sudah tersimpan; tidak mengubah progres giliran. */
export const reviseAnswerSchema = submitAnswerSchema;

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
  questionText: llmText(QUESTION_TEXT_MAX, {
    min: 1,
    message: "Pertanyaan wajib diisi.",
  }),
  tone: llmText(30).default("neutral"),
  decisionNote: llmText(DECISION_NOTE_MAX, {
    min: 1,
    message: "Catatan keputusan wajib diisi.",
  }),
  isFollowUp: z.boolean().default(false),
});

export type QuestionGeneration = z.infer<typeof questionGenerationSchema>;

/** Skema keluaran LLM untuk kerangka jawaban (mode latihan). */
export const hintGenerationSchema = z.object({
  bulletPoints: llmTextList(HINT_BULLET_MAX, 240, {
    min: 1,
    message: "Kerangka jawaban tidak boleh kosong.",
  }),
  basedOnFacts: llmTextList(HINT_FACT_MAX, 240).default([]),
});

export type HintGeneration = z.infer<typeof hintGenerationSchema>;
