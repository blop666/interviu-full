import { corrections, evaluations } from "@/lib/db/schema";
import {
  CONTENT_ASPECT_LABELS,
  LANGUAGE_ASPECT_LABELS,
  toAspectDtos,
} from "@/lib/domain/evaluation";
import type { CorrectionDTO, EvaluationDTO } from "@/types/evaluation";

export type EvaluationRow = typeof evaluations.$inferSelect;
export type CorrectionRow = typeof corrections.$inferSelect;

export function toCorrectionDtos(rows: CorrectionRow[]): CorrectionDTO[] {
  // Koreksi `dropped` TIDAK PERNAH dikirim ke user (BR-EVAL-004).
  return rows
    .filter((row) => row.status !== "dropped")
    .map((row) => ({
      id: row.id,
      category: row.category,
      originalQuote: row.originalQuote,
      suggestedFix: row.suggestedFix,
      explanationId: row.explanationId,
      status: row.status as CorrectionDTO["status"],
    }));
}

export function toEvaluationDto(
  evaluation: EvaluationRow | null,
  correctionRows: CorrectionRow[],
): EvaluationDTO {
  if (!evaluation) {
    return {
      answerId: "",
      status: "pending",
      isEstimation: true,
      contentEval: null,
      languageEval: null,
    };
  }

  const hasContent = evaluation.contentScore !== null;
  const hasLanguage = evaluation.languageScore !== null;

  return {
    answerId: evaluation.answerId,
    status: evaluation.status as EvaluationDTO["status"],
    isEstimation: true,
    contentEval:
      hasContent && evaluation.contentFeedback !== null
        ? {
            score: evaluation.contentScore as number,
            aspects: toAspectDtos(
              evaluation.contentAspects,
              CONTENT_ASPECT_LABELS,
            ),
            feedbackId: evaluation.contentFeedback,
          }
        : null,
    languageEval: hasLanguage
      ? {
          score: evaluation.languageScore as number,
          aspects: toAspectDtos(
            evaluation.languageAspects,
            LANGUAGE_ASPECT_LABELS,
          ),
          corrections: toCorrectionDtos(correctionRows),
        }
      : null,
  };
}
