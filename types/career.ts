import type { TargetLang } from "./profile";

export interface CareerSuggestionsRequest {
  profileId: string;
  preferredLang?: TargetLang;
}

export interface CareerSuggestionItem {
  id: string;
  roleTitle: string;
  rationaleId: string;
  matchedFacts: string[];
  suggestedTargetLang: TargetLang;
  sampleJobSummary: string;
}

export interface CareerSuggestionsDTO {
  isEstimation: true;
  disclaimerId: string;
  suggestions: CareerSuggestionItem[];
}
