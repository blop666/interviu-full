export type TargetLang = "en-US" | "de-DE" | "ja-JP";
export type InterviewMode = "simulation" | "practice";
export type LanguageNoteCategory =
  | "grammar"
  | "vocabulary"
  | "register"
  | "pronunciation"
  | "content";

export interface ProfileExperience {
  role: string;
  organization: string;
  period: string;
  highlights: string[];
}

export interface ProfileEducation {
  institution: string;
  degreeOrMajor: string;
  period: string;
}

export interface ProfileDTO {
  id: string;
  headline: string;
  summary: string;
  skills: string[];
  experiences: ProfileExperience[];
  education: ProfileEducation[];
  languages: Array<{ name: string; selfLevel?: string }>;
  isConfirmed: boolean;
  updatedAt: string;
}

export interface UpdateProfileRequest {
  headline?: string;
  summary?: string;
  skills?: string[];
  experiences?: ProfileExperience[];
  education?: ProfileEducation[];
  isConfirmed?: boolean;
}

export interface LanguageNoteDTO {
  id: string;
  targetLang: TargetLang;
  category: LanguageNoteCategory;
  pattern: string;
  explanationId: string;
  frequency: number;
  isActive: boolean;
  lastSeenAt: string;
}
