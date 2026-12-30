"use client";

import { useQuery } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { buildStubReport } from "@/lib/demo/stub-report";
import { findStubSession, listStubSessions } from "@/lib/demo/stub-sessions";
import { queryKeys } from "@/lib/query-keys";
import { ApiClientError } from "@/types/api";
import type { ReportDTO } from "@/types/report";

const TERMINAL_REPORT_ERROR_CODES = new Set([
  "SESSION_STATE_INVALID",
  "NOT_FOUND",
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "CONSENT_REQUIRED",
  "VALIDATION_ERROR",
  "QUOTA_EXCEEDED",
]);

export function isTerminalReportError(error: unknown): boolean {
  if (!(error instanceof ApiClientError)) return false;
  if (TERMINAL_REPORT_ERROR_CODES.has(error.code)) return true;
  return (
    error.status === 400 ||
    error.status === 401 ||
    error.status === 403 ||
    error.status === 404 ||
    error.status === 409
  );
}

export function shouldRetryReportQuery(
  failureCount: number,
  error: unknown,
): boolean {
  if (isTerminalReportError(error)) return false;
  return failureCount < 8;
}

export function getReportRefetchInterval(query: {
  state: { data?: ReportDTO; error?: unknown };
}): number | false {
  if (query.state.data) return false;
  if (isTerminalReportError(query.state.error)) return false;
  return 1600;
}

export function useSessionReport(sessionId: string) {
  return useQuery({
    queryKey: queryKeys.report(sessionId),
    enabled: Boolean(sessionId),
    staleTime: 60_000,
    // Report generation is idempotent. Retry quickly on transient failures
    // while background work settles, but stop immediately on terminal 4xx
    // responses such as 409 SESSION_STATE_INVALID.
    retry: shouldRetryReportQuery,
    retryDelay: 900,
    refetchInterval: getReportRefetchInterval,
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
