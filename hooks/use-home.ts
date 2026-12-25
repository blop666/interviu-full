"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { listStubSessions, removeStubSession } from "@/lib/demo/stub-sessions";
import { queryKeys } from "@/lib/query-keys";
import { buildStubStudyDays } from "@/lib/study-streak";
import type { PaginatedList } from "@/types/api";
import type { HomeSummaryDTO, SessionListItemDTO } from "@/types/home";

const SESSION_PAGE_SIZE = 10;

export function useHomeSummary(userId: string) {
  return useQuery({
    queryKey: queryKeys.homeSummary(userId),
    enabled: Boolean(userId),
    staleTime: 30_000,
    queryFn: async () => {
      if (USE_STUB_BE) {
        const stubSessions = listStubSessions();
        return {
          activeSession: null,
          scoreTrend: stubSessions
            .filter((s) => s.contentScore !== null && s.languageScore !== null)
            .slice()
            .sort(
              (a, b) =>
                new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            )
            .map((s) => ({
              sessionId: s.id,
              date: s.createdAt,
              targetLang: s.targetLang,
              contentScore: s.contentScore!,
              languageScore: s.languageScore!,
            })),
          topLanguageNotesCount: 2,
          quota: {
            dateWib: "2026-12-12",
            sessionsUsed: 1,
            sessionsLimit: 3,
            aiCallsUsed: 8,
            aiCallsLimit: 40,
            speechSecondsUsed: 120,
            speechSecondsLimit: 900,
          },
          studyDays: buildStubStudyDays(),
        } satisfies HomeSummaryDTO;
      }
      return apiRequest<HomeSummaryDTO>("/api/home/summary");
    },
  });
}

export function useSessionsHistory(
  userId: string,
  filters: { targetLang?: string; status?: string }
) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.sessions(userId, filters),
    enabled: Boolean(userId),
    staleTime: 60_000,
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      if (USE_STUB_BE) {
        const stubSessions = listStubSessions();
        const items = stubSessions.filter((s) => {
          if (filters.targetLang && s.targetLang !== filters.targetLang) return false;
          if (filters.status && s.status !== filters.status) return false;
          return true;
        });
        return { items, nextCursor: null } satisfies PaginatedList<SessionListItemDTO>;
      }
      const params = new URLSearchParams();
      params.set("limit", String(SESSION_PAGE_SIZE));
      if (pageParam) params.set("cursor", pageParam);
      if (filters.targetLang) params.set("targetLang", filters.targetLang);
      if (filters.status) params.set("status", filters.status);
      return apiRequest<PaginatedList<SessionListItemDTO>>(
        `/api/sessions?${params.toString()}`
      );
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  const pages = query.data?.pages ?? [];
  const lastPage = pages.length > 0 ? pages[pages.length - 1] : undefined;

  return {
    ...query,
    data: query.data
      ? {
          items: pages.flatMap((page) => page.items),
          nextCursor: lastPage?.nextCursor ?? null,
        }
      : undefined,
  };
}

export function useDeleteSession(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      if (USE_STUB_BE) {
        removeStubSession(sessionId);
        return { deleted: true, id: sessionId };
      }
      return apiRequest<{ deleted: boolean; id: string }>(
        `/api/sessions/${sessionId}`,
        { method: "DELETE" }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions", userId] });
      queryClient.invalidateQueries({ queryKey: queryKeys.homeSummary(userId) });
    },
  });
}
