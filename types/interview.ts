import type { InterviewMode, TargetLang } from "./profile";

export type DeliveryTone = "warm" | "neutral" | "probing" | "closing";

export interface InterviewTurnDTO {
  id: string;
  turnNumber: number;
  topicTitle: string;
  questionText: string;
  isFollowUp: boolean;
  delivery: { tone: DeliveryTone };
  decisionNote: string;
  answer: {
    id: string;
    answerText: string;
    inputMode: "text" | "voice";
  } | null;
}

export interface InterviewStateDTO {
  sessionId: string;
  status: "draft" | "in_progress" | "completed" | "partial" | "abandoned";
  mode: InterviewMode;
  targetLang: TargetLang;
  currentTurn: number;
  totalTurns: 6;
  turns: InterviewTurnDTO[];
}

export interface SubmitAnswerRequest {
  answerText: string;
  inputMode: "text" | "voice";
  idempotencyKey: string;
}

export interface SubmitAnswerResponse {
  answerId: string;
  turnNumber: number;
  evaluationStatus: "pending" | "evaluating";
  nextTurn: InterviewTurnDTO | null;
  sessionStatus: "in_progress" | "completed";
}

export interface AnswerHintDTO {
  bulletPoints: string[];
  basedOnFacts: string[];
}

export interface StopSessionResponse {
  sessionId: string;
  status: "partial" | "abandoned";
  answeredCount: number;
}
