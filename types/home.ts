import type { PracticeLevel } from "./plan";
import type { InterviewMode, TargetLang } from "./profile";

export interface SessionListItemDTO {
  id: string;
  targetLang: TargetLang;
  level: PracticeLevel;
  mode: InterviewMode;
  status: "draft" | "in_progress" | "completed" | "partial" | "abandoned";
  currentTurn: number;
  contentScore: number | null;
  languageScore: number | null;
  createdAt: string;
}

export interface HomeSummaryDTO {
  activeSession: {
    id: string;
    status: "in_progress";
    targetLang: TargetLang;
    mode: InterviewMode;
    currentTurn: number;
    updatedAt: string;
  } | null;
  scoreTrend: Array<{
    sessionId: string;
    date: string;
    targetLang: TargetLang;
    contentScore: number;
    languageScore: number;
  }>;
  topLanguageNotesCount: number;
  quota: {
    dateWib: string;
    sessionsUsed: number;
    sessionsLimit: number;
    aiCallsUsed: number;
    aiCallsLimit: number;
  };
}
