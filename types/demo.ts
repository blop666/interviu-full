import type { TargetLang } from "@/types/plan";

export type SamplePlanTopic = {
  index: number;
  title: string;
  weight: number;
  focus: string;
};

export type SampleTurnReview = {
  turnNumber: number;
  topicTitle: string;
  questionText: string;
  answerText: string;
  contentFeedbackId: string;
  corrections: Array<{
    originalQuote: string;
    suggestedFix: string;
    explanationId: string;
  }>;
};

export type SampleSessionDTO = {
  isStaticSample: true;
  targetLang: TargetLang;
  profile: {
    headline: string;
    summary: string;
    skills: string[];
  };
  jobPosting: {
    roleTitle: string;
    companyName: string;
    requirements: string[];
  };
  plan: {
    topics: SamplePlanTopic[];
    decisionTrace: {
      cvFactsUsed: string[];
      jobRequirementsUsed: string[];
      rationaleId: string;
    };
  };
  report: {
    contentScore: number;
    languageScore: number;
    summaryId: string;
    topPriorities: string[];
    pronunciationCard: {
      available: boolean;
      prosodyStatus: "available" | "not_available";
      priorityWords: Array<{
        word: string;
        accuracyScore: number;
        status: "good" | "needs_practice";
      }>;
      noteId: string;
    };
    turnsReview: SampleTurnReview[];
  };
};

export type DemoResetResponse = {
  reset: boolean;
  seededSessionsCount: number;
};
