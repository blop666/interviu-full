import {
  contentEvaluationSchema,
  languageEvaluationSchema,
  type ContentEvaluationOutput,
  type CorrectionCategory,
  type LanguageEvaluationOutput,
} from "@/lib/domain/evaluation";
import {
  buildEvalContentUser,
  EVAL_CONTENT_SYSTEM,
} from "@/lib/prompts/eval-content";
import {
  buildEvalLanguageUser,
  EVAL_LANGUAGE_SYSTEM,
} from "@/lib/prompts/eval-language";
import { runStructuredJson } from "@/lib/providers/llm/gateway";
import { sanitizeIndonesianText } from "@/lib/llm/sanitize";
import { computeAspectScore } from "@/lib/scoring/calculator";
import { verifyQuoteInAnswer } from "@/lib/verification/quote";
import type { TargetLang } from "@/types/plan";

export type CoreEvaluationInput = {
  targetLang: TargetLang;
  questionText: string;
  answerText: string;
  topicTitle: string;
  userId?: string | null;
  sessionId?: string | null;
  profileHint?: string | null;
};

export type EvaluatedCorrection = {
  category: CorrectionCategory;
  originalQuote: string;
  suggestedFix: string;
  explanationId: string;
  status: "verified" | "dropped";
};

export type CoreEvaluationResult = {
  contentScore: number;
  contentAspects: Record<string, number>;
  contentFeedback: string;
  languageScore: number;
  languageAspects: Record<string, number>;
  corrections: EvaluatedCorrection[];
  rawContent: ContentEvaluationOutput;
  rawLanguage: LanguageEvaluationOutput;
};

export function scaleAspect(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  const clamped = Math.min(5, Math.max(1, raw));
  return Math.round((clamped / 5) * 100);
}

export function scaleAspects(
  aspects: Record<string, number>,
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const [key, value] of Object.entries(aspects)) {
    result[key] = scaleAspect(value);
  }
  return result;
}

/**
 * Inti evaluasi jawaban (Isi + Bahasa) tanpa keterikatan basis data.
 *
 * Dipakai bersama oleh:
 * 1. Background worker runner produksi (`lib/evaluation/runner.ts`)
 * 2. Gate evaluasi kualitas golden set (`scripts/gate-golden-set.ts`)
 *
 * Seluruh aturan penilaian (skor dihitung di kode, kutipan wajib verifikasi,
 * sanitasi aksara asing) berlaku konsisten di kedua tempat.
 */
export async function runCoreEvaluation(
  input: CoreEvaluationInput,
): Promise<CoreEvaluationResult> {
  const [content, language] = await Promise.all([
    runStructuredJson({
      component: "eval-content",
      system: EVAL_CONTENT_SYSTEM,
      user: buildEvalContentUser({
        targetLang: input.targetLang,
        questionText: input.questionText,
        answerText: input.answerText,
        topicTitle: input.topicTitle,
        profileHint: input.profileHint,
      }),
      schema: contentEvaluationSchema,
      userId: input.userId,
      sessionId: input.sessionId,
      isMeaningful: (data) => data.feedback.trim().length > 0,
    }),
    runStructuredJson({
      component: "eval-language",
      system: EVAL_LANGUAGE_SYSTEM,
      user: buildEvalLanguageUser({
        targetLang: input.targetLang,
        questionText: input.questionText,
        answerText: input.answerText,
      }),
      schema: languageEvaluationSchema,
      userId: input.userId,
      sessionId: input.sessionId,
      isMeaningful: (data) =>
        Object.values(data.aspects).some((value) => Number.isFinite(value)),
    }),
  ]);

  const contentAspects = scaleAspects(content.aspects);
  const languageAspects = scaleAspects(language.aspects);
  const contentScore = computeAspectScore(content.aspects);
  const languageScore = computeAspectScore(language.aspects);

  const corrections: EvaluatedCorrection[] = (language.corrections ?? []).map(
    (correction) => ({
      category: correction.category,
      originalQuote: correction.originalQuote,
      suggestedFix: correction.suggestedFix,
      explanationId: sanitizeIndonesianText(correction.explanationId, {
        allowJapanese: input.targetLang === "ja-JP",
      }),
      // Kutipan yang tidak terbukti TIDAK PERNAH dikirim ke user (BR-EVAL-004)
      status: verifyQuoteInAnswer(correction.originalQuote, input.answerText)
        ? "verified"
        : "dropped",
    }),
  );

  const contentFeedback = sanitizeIndonesianText(content.feedback, {
    allowJapanese: input.targetLang === "ja-JP",
  });

  return {
    contentScore,
    contentAspects,
    contentFeedback,
    languageScore,
    languageAspects,
    corrections,
    rawContent: content,
    rawLanguage: language,
  };
}
