export type AspectDTO = {
  key: string;
  label: string;
  score: number;
};

export type CorrectionStatus = "verified" | "dropped" | "reported";

export type CorrectionDTO = {
  id: string;
  category: string;
  originalQuote: string;
  suggestedFix: string;
  explanationId: string;
  status: CorrectionStatus;
};

export type ContentEvaluationDTO = {
  score: number;
  aspects: AspectDTO[];
  feedbackId: string;
};

export type LanguageEvaluationDTO = {
  score: number;
  aspects: AspectDTO[];
  corrections: CorrectionDTO[];
};

export type EvaluationDTO = {
  answerId: string;
  status: "pending" | "evaluating" | "ready" | "failed";
  /** Skor selalu estimasi latihan — tidak pernah setara nilai resmi (BR-EVAL-003). */
  isEstimation: true;
  contentEval: ContentEvaluationDTO | null;
  languageEval: LanguageEvaluationDTO | null;
};

export type ReportCorrectionRequest = {
  reason?: string;
};

export type CorrectionReportDTO = {
  id: string;
  status: CorrectionStatus;
};
