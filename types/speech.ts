import type { TargetLang } from "./profile";

export interface TranscribeResponseDTO {
  transcript: string;
  language: TargetLang;
  confidence: number;
  pronunciation: {
    available: boolean;
    prosodyStatus: "available" | "not_available";
    words: Array<{
      word: string;
      accuracyScore: number;
      status: "good" | "needs_practice";
    }>;
  };
}

export interface TtsRequest {
  text: string;
  targetLang: TargetLang;
  purpose: "question" | "pronunciation_example";
}
