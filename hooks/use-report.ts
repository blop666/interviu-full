"use client";

import { useQuery } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { buildStubReport } from "@/lib/demo/stub-report";
import { findStubSession, listStubSessions } from "@/lib/demo/stub-sessions";
import { queryKeys } from "@/lib/query-keys";
import type { ReportDTO } from "@/types/report";

export function useSessionReport(sessionId: string) {
  return useQuery({
    queryKey: queryKeys.report(sessionId),
    enabled: Boolean(sessionId),
    staleTime: 60_000,
    // Report generation is idempotent. Retry quickly while the background
    // evaluation settles, but do not keep a slow 50-second retry tail.
    retry: 8,
    retryDelay: 900,
    refetchInterval: (query) => (query.state.data ? false : 1600),
    queryFn: async () => {
      if (USE_STUB_BE) {
        const fallback = listStubSessions()[0] ?? {
          id: sessionId,
          targetLang: "en-US" as const,
          level: "beginner" as const,
          mode: "practice" as const,
          status: "partial" as const,
          currentTurn: 3,
          contentScore: 70,
          languageScore: 70,
          createdAt: "2026-12-11T12:00:00.000Z",
        };
        const session =
          findStubSession(sessionId) ??
          {
            ...fallback,
            id: sessionId,
            status: "partial" as const,
            currentTurn: 3,
          };
        return buildStubReport(session) satisfies ReportDTO;
      }
      return apiRequest<ReportDTO>(`/api/sessions/${sessionId}/report`);
    },
  });
}
