export interface AspectScoreDTO {
  key: string;
  label: string;
  score: number;
}

export interface CorrectionDTO {
  id: string;
  category: "grammar" | "vocabulary" | "naturalness" | "etiquette";
  originalQuote: string;
  suggestedFix: string;
  explanationId: string;
  status: "verified" | "reported";
}

export interface EvaluationDTO {
  answerId: string;
  status: "pending" | "evaluating" | "ready" | "failed";
  isEstimation: true;
  contentEval: {
    score: number;
    aspects: AspectScoreDTO[];
    feedbackId: string;
  } | null;
  languageEval: {
    score: number;
    aspects: AspectScoreDTO[];
    corrections: CorrectionDTO[];
  } | null;
}
