import type { EvaluationDTO } from "@/types/evaluation";
import type {
  InterviewLevel,
  SessionMode,
  SessionStatus,
  TargetLang,
} from "@/types/plan";

export type PronunciationWordDTO = {
  word: string;
  accuracyScore: number;
  status: "good" | "needs_practice";
};

export type PronunciationCardDTO = {
  available: boolean;
  priorityWords: PronunciationWordDTO[];
  noteId: string;
};

export type TurnPronunciationDTO = {
  available: boolean;
  prosodyStatus: "available" | "not_available";
  words: PronunciationWordDTO[];
};

export type TurnReviewDTO = {
  turnNumber: number;
  topicTitle: string;
  questionText: string;
  answerText: string;
  inputMode: "text" | "voice";
  evaluation: EvaluationDTO | null;
  pronunciation: TurnPronunciationDTO | null;
};

export type ReportDecisionTraceDTO = {
  turnsEvaluated: number;
  verifiedCorrectionsCount: number;
  droppedCorrectionsCount: number;
  notesUpdatedCount: number;
};

export type ReportDTO = {
  sessionId: string;
  status: SessionStatus;
  isPartial: boolean;
  isEstimation: true;
  targetLang: TargetLang;
  mode: SessionMode;
  level: InterviewLevel;
  contentScore: number;
  languageScore: number;
  overallScore: number;
  summaryId: string;
  topPriorities: string[];
  pronunciationCard: PronunciationCardDTO;
  decisionTrace: ReportDecisionTraceDTO;
  turnsReview: TurnReviewDTO[];
  createdAt: string;
};
