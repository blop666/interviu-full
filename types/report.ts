import type { EvaluationDTO } from "./evaluation";
import type { InterviewMode, TargetLang } from "./profile";

export interface PronunciationWordDTO {
  word: string;
  accuracyScore: number;
  status: "good" | "needs_practice";
}

export interface TurnReviewDTO {
  turnNumber: number;
  topicTitle: string;
  questionText: string;
  answerText: string;
  inputMode: "text" | "voice";
  evaluation: EvaluationDTO;
  pronunciation?: {
    available: boolean;
    prosodyStatus: "available" | "not_available";
    words: PronunciationWordDTO[];
  };
}

export interface ReportDTO {
  sessionId: string;
  status: "completed" | "partial";
  isPartial: boolean;
  isEstimation: true;
  targetLang: TargetLang;
  mode: InterviewMode;
  contentScore: number;
  languageScore: number;
  summaryId: string;
  topPriorities: string[];
  pronunciationCard: {
    available: boolean;
    priorityWords: PronunciationWordDTO[];
    noteId: string;
  };
  decisionTrace: {
    turnsEvaluated: number;
    verifiedCorrectionsCount: number;
    droppedCorrectionsCount: number;
    notesUpdatedCount: number;
  };
  turnsReview: TurnReviewDTO[];
  createdAt: string;
}
