export const queryKeys = {
  me: ["me"] as const,
  profile: (userId: string) => ["profile", userId] as const,
  careerSuggestions: (userId: string) => ["career-suggestions", userId] as const,
  documents: (userId: string) => ["documents", userId] as const,
  jobPosting: (jobId: string) => ["job-posting", jobId] as const,
  sessions: (userId: string, filters?: Record<string, string | undefined>) =>
    ["sessions", userId, filters ?? {}] as const,
  session: (sessionId: string) => ["session", sessionId] as const,
  briefing: (sessionId: string) => ["briefing", sessionId] as const,
  turns: (sessionId: string) => ["turns", sessionId] as const,
  evaluation: (answerId: string) => ["evaluation", answerId] as const,
  report: (sessionId: string) => ["report", sessionId] as const,
  languageNotes: (userId: string, targetLang?: string) =>
    ["language-notes", userId, targetLang ?? "all"] as const,
  homeSummary: (userId: string) => ["home-summary", userId] as const,
  settings: (userId: string) => ["settings", userId] as const,
  quota: (userId: string) => ["quota", userId] as const,
};
