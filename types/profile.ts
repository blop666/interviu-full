export type TargetLangDto = "en-US" | "de-DE" | "ja-JP";

export type ProfileExperienceDto = {
  role: string;
  organization: string | null;
  period: string | null;
  highlights: string[];
};

export type ProfileEducationDto = {
  institution: string;
  degreeOrMajor: string | null;
  period: string | null;
};

export type ProfileLanguageDto = {
  name: string;
  selfLevel: string | null;
};

export type ProfileDTO = {
  id: string;
  headline: string | null;
  summary: string | null;
  skills: string[];
  experiences: ProfileExperienceDto[];
  education: ProfileEducationDto[];
  languages: ProfileLanguageDto[];
  defaultTargetLang: TargetLangDto;
  defaultMode: "practice" | "simulation";
  isConfirmed: boolean;
  updatedAt: string;
};

export type UpdateProfileRequest = {
  headline?: string | null;
  summary?: string | null;
  skills?: string[];
  experiences?: ProfileExperienceDto[];
  education?: ProfileEducationDto[];
  languages?: ProfileLanguageDto[];
  defaultTargetLang?: TargetLangDto;
  defaultMode?: "practice" | "simulation";
  isConfirmed?: boolean;
};

export type NoteCategoryDto =
  | "grammar"
  | "vocabulary"
  | "register"
  | "pronunciation"
  | "content";

export type LanguageNoteDTO = {
  id: string;
  targetLang: TargetLangDto;
  category: NoteCategoryDto;
  pattern: string;
  explanationId: string | null;
  frequency: number;
  isActive: boolean;
  lastSeenAt: string;
  createdAt: string;
};

export type LanguageNoteListResponse = {
  items: LanguageNoteDTO[];
  nextCursor: string | null;
};

export type UpdateLanguageNoteRequest = {
  pattern?: string;
  explanationId?: string | null;
  isActive?: boolean;
};

/* ---------------------------------------------------------------------------
 * Alias kompatibilitas FE (lihat 00_CODEBASE.md §3.2 aturan 3).
 * ------------------------------------------------------------------------- */

/** Alias lama FE untuk `TargetLangDto`. */
export type TargetLang = TargetLangDto;

/** Alias lama FE untuk mode sesi (`SessionMode`). */
export type InterviewMode = "practice" | "simulation";
