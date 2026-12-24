export type TargetLang = "en-US" | "de-DE" | "ja-JP";
export type InterviewLevel = "beginner" | "intermediate" | "advanced";
export type SessionMode = "practice" | "simulation";
export type SessionStatus =
  | "draft"
  | "in_progress"
  | "completed"
  | "partial"
  | "abandoned";

export type CreateSessionRequest = {
  profileId: string;
  jobPostingId?: string | null;
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: SessionMode;
};

export type SessionSummaryDTO = {
  id: string;
  status: SessionStatus;
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: SessionMode;
  currentTurn: number;
  createdAt: string;
};

export type GeneratePlanRequest = {
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: SessionMode;
};

export type PlanTopicDTO = {
  /** Posisi slot 1..6. Bobot terikat ke slot, bukan ke topik (CC-04). */
  index: number;
  title: string;
  weight: number;
  focus: string;
};

export type MatchSummaryDTO = {
  level: string;
  matchedSkills: string[];
  gaps: string[];
  note: string;
};

export type DecisionTraceDTO = {
  cvFactsUsed: string[];
  jobRequirementsUsed: string[];
  languageNotesApplied: string[];
  rationaleId: string;
};

export type SessionPlanDTO = {
  sessionId: string;
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: SessionMode;
  matchSummary: MatchSummaryDTO;
  topics: PlanTopicDTO[];
  decisionTrace: DecisionTraceDTO;
  /**
   * Asal penyusunan rencana: "llm" (disusun AI) atau "fallback" (jaring pengaman deterministik).
   * Transparan ke pengguna/juri (P0-4).
   */
  planSource?: "llm" | "fallback";
};

export type EtiquetteTipDTO = {
  id: string;
  title: string;
  body: string;
  example?: string;
  avoid?: string;
};

export type BriefingDTO = {
  sessionId: string;
  targetLang: TargetLang;
  level: InterviewLevel;
  mode: SessionMode;
  plan: SessionPlanDTO;
  etiquetteTips: EtiquetteTipDTO[];
  openingPhraseExample: string;
  closingPhraseExample: string;
  structureHint: string;
  interviewerTone: string;
  expectedAnswerSeconds: { min: number; max: number };
};

/* ---------------------------------------------------------------------------
 * Alias kompatibilitas FE (lihat 00_CODEBASE.md §3.2 aturan 3).
 * ------------------------------------------------------------------------- */

/** Alias lama FE untuk `InterviewLevel`. */
export type PracticeLevel = InterviewLevel;
