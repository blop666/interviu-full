"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { SAMPLE_SESSIONS } from "@/lib/demo/sample-sessions";
import type { DemoResetResponse, SampleSessionDTO } from "@/types/demo";
import type { TargetLang } from "@/types/profile";

export function useSampleSession(lang: TargetLang) {
  return useQuery({
    queryKey: ["demo-sample", lang] as const,
    staleTime: Infinity,
    queryFn: async () => {
      if (USE_STUB_BE) return SAMPLE_SESSIONS[lang];
      return apiRequest<SampleSessionDTO>(
        `/api/demo/sample?lang=${encodeURIComponent(lang)}`
      );
    },
  });
}

export function useResetDemo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (USE_STUB_BE) {
        return { reset: true, seededSessionsCount: 1 } satisfies DemoResetResponse;
      }
      return apiRequest<DemoResetResponse>("/api/demo/reset", {
        method: "POST",
        body: JSON.stringify({}),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
    },
  });
}
