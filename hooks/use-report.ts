"use client";

import { useQuery } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { SAMPLE_SESSIONS } from "@/lib/demo/sample-sessions";
import { queryKeys } from "@/lib/query-keys";
import type { ReportDTO } from "@/types/report";

export function useSessionReport(sessionId: string) {
  return useQuery({
    queryKey: queryKeys.report(sessionId),
    enabled: Boolean(sessionId),
    staleTime: 60_000,
    queryFn: async () => {
      if (USE_STUB_BE) {
        return {
          ...SAMPLE_SESSIONS["en-US"].report,
          sessionId,
        } satisfies ReportDTO;
      }
      return apiRequest<ReportDTO>(`/api/sessions/${sessionId}/report`);
    },
  });
}
