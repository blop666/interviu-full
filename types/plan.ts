import type { InterviewMode, TargetLang } from "./profile";

export type PracticeLevel = "beginner" | "intermediate" | "advanced";

export interface SessionSummaryDTO {
  id: string;
  status: "draft" | "in_progress" | "completed" | "partial" | "abandoned";
  targetLang: TargetLang;
  level: PracticeLevel;
  mode: InterviewMode;
  currentTurn: number;
  createdAt: string;
}

export interface PlanTopicDTO {
  index: number;
  title: string;
  weight: number;
  focus: string;
}

export interface SessionPlanDTO {
  sessionId: string;
  targetLang: TargetLang;
  level: PracticeLevel;
  mode: InterviewMode;
  matchSummary: {
    level: string;
    matchedSkills: string[];
    gaps: string[];
    note: string;
  };
  topics: PlanTopicDTO[];
  decisionTrace: {
    cvFactsUsed: string[];
    jobRequirementsUsed: string[];
    languageNotesApplied: string[];
    rationaleId: string;
  };
}

export interface BriefingDTO {
  sessionId: string;
  targetLang: TargetLang;
  mode: InterviewMode;
  etiquetteTips: string[];
  openingPhraseExample: string;
  plan: SessionPlanDTO;
}
