export type CareerTargetLang = "en-US" | "de-DE" | "ja-JP";

export type CareerSuggestionsRequest = {
  profileId: string;
  preferredLang?: CareerTargetLang;
};

export type CareerSuggestionItem = {
  id: string;
  roleTitle: string;
  rationaleId: string;
  matchedFacts: string[];
  suggestedTargetLang: CareerTargetLang;
  sampleJobSummary: string;
};

export type CareerSuggestionsDTO = {
  /** Selalu `true`: saran adalah perkiraan, bukan tes bakat resmi. */
  isEstimation: true;
  disclaimerId: string;
  suggestions: CareerSuggestionItem[];
};
