export type DetectedLanguageDto = "en" | "de" | "ja" | "id" | "other";

export type JobPostingDTO = {
  id: string;
  sourceType: "paste" | "url";
  sourceUrl: string | null;
  roleTitle: string;
  companyName: string | null;
  detectedLanguage: DetectedLanguageDto;
  suggestedTargetLang: "en-US" | "de-DE" | "ja-JP" | null;
  requirements: string[];
  niceToHave: string[];
  status: "pending" | "fetched" | "failed";
  createdAt: string;
};

export type CreateJobPostingRequest = {
  url?: string | null;
  rawText?: string | null;
  sessionId?: string | null;
};
