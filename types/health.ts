export type ProviderState = "configured" | "not_configured";

export type HealthDTO = {
  status: "ok" | "degraded";
  database: "up" | "down";
  demoOnly: boolean;
  providers: {
    llm: ProviderState;
    stt: ProviderState;
    tts: ProviderState;
    pronunciation: ProviderState;
  };
  timestamp: string;
};

export type UsageSummaryDTO = {
  dateWib: string;
  sessionsUsed: number;
  sessionsLimit: number;
  aiCallsUsed: number;
  aiCallsLimit: number;
  /** Detik audio suara yang terpakai hari ini (Batch 3). */
  speechSecondsUsed: number;
  speechSecondsLimit: number;
  demoOnly: boolean;
};
