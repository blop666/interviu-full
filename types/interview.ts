import type {
  InterviewLevel,
  SessionMode,
  SessionStatus,
  TargetLang,
} from "@/types/plan";

export type DeliveryTone = "warm" | "neutral" | "probing" | "closing";

export type EvaluationStatus = "pending" | "evaluating" | "ready" | "failed";

export type AnswerSummaryDTO = {
  id: string;
  answerText: string;
  inputMode: "text" | "voice";
  charCount: number;
  evaluationStatus: EvaluationStatus;
};

export type TurnDTO = {
  id: string;
  turnNumber: number;
  topicTitle: string;
  questionText: string;
  isFollowUp: boolean;
  delivery: { tone: DeliveryTone };
  decisionNote: string;
  answer: AnswerSummaryDTO | null;
};

export type InterviewStateDTO = {
  sessionId: string;
  status: SessionStatus;
  mode: SessionMode;
  targetLang: TargetLang;
  level: InterviewLevel;
  currentTurn: number;
  totalTurns: number;
  turns: TurnDTO[];
};

export type SubmitAnswerRequest = {
  answerText: string;
  inputMode: "text" | "voice";
  idempotencyKey: string;
};

export type ReviseAnswerResponse = {
  answerId: string;
  turnNumber: number;
  evaluationStatus: EvaluationStatus;
};

export type SubmitAnswerResponse = {
  answerId: string;
  turnNumber: number;
  evaluationStatus: EvaluationStatus;
  nextTurn: TurnDTO | null;
  /**
   * `true` bila giliran berikutnya belum siap dan FE harus polling
   * `GET /api/sessions/[id]/state` untuk mengambil pertanyaannya.
   */
  nextTurnPending: boolean;
  sessionStatus: SessionStatus;
};

export type HintDTO = {
  bulletPoints: string[];
  basedOnFacts: string[];
};

export type StopSessionResponse = {
  sessionId: string;
  status: SessionStatus;
  answeredCount: number;
};

/* ---------------------------------------------------------------------------
 * Alias kompatibilitas FE (lihat 00_CODEBASE.md §3.2 aturan 3).
 * ------------------------------------------------------------------------- */

/** Alias lama FE untuk `TurnDTO`. */
export type InterviewTurnDTO = TurnDTO;

/** Alias lama FE untuk `HintDTO`. */
export type AnswerHintDTO = HintDTO;
