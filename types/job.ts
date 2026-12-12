import type { TargetLang } from "./profile";

export interface CreateJobPostingRequest {
  url?: string | null;
  rawText?: string | null;
}

export interface JobPostingDTO {
  id: string;
  sourceType: "paste" | "url";
  sourceUrl: string | null;
  roleTitle: string;
  companyName: string | null;
  detectedLanguage: "en" | "de" | "ja" | "id" | "other";
  suggestedTargetLang: TargetLang | null;
  requirements: string[];
  niceToHave: string[];
  status: "pending" | "fetched" | "failed";
  createdAt: string;
}
