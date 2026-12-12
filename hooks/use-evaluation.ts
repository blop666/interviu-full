"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { CorrectionDTO, EvaluationDTO } from "@/types/evaluation";

const reportedIds = new Set<string>();

export function useAnswerEvaluation(answerId: string | null) {
  return useQuery({
    queryKey: queryKeys.evaluation(answerId ?? ""),
    enabled: Boolean(answerId),
    staleTime: 60_000,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "pending" || status === "evaluating" ? 3_000 : false;
    },
    queryFn: async () => {
      if (USE_STUB_BE) {
        const corrId = `corr-${answerId}`;
        return {
          answerId: answerId!,
          status: "ready",
          isEstimation: true,
          contentEval: {
            score: 80,
            aspects: [
              { key: "relevance", label: "Relevansi", score: 84 },
              { key: "depth", label: "Kedalaman", score: 78 },
              { key: "structure", label: "Struktur", score: 80 },
              { key: "evidence", label: "Bukti Nyata", score: 78 },
            ],
            feedbackId:
              "Jawaban sudah relevan. Tambahkan detail hasil atau metrik singkat agar lebih kuat.",
          },
          languageEval: {
            score: 75,
            aspects: [
              { key: "grammar", label: "Tata Bahasa", score: 72 },
              { key: "vocabulary", label: "Kosakata", score: 76 },
              { key: "naturalness", label: "Kewajaran", score: 75 },
              { key: "etiquette", label: "Etiket", score: 78 },
            ],
            corrections: [
              {
                id: corrId,
                category: "grammar",
                originalQuote: "I work on React project",
                suggestedFix: "I worked on a React project",
                explanationId:
                  "Gunakan past tense 'worked' untuk pengalaman lampau dan artikel 'a'.",
                status: reportedIds.has(corrId) ? "reported" : "verified",
              },
            ],
          },
        } satisfies EvaluationDTO;
      }

      return apiRequest<EvaluationDTO>(`/api/answers/${answerId}/evaluation`);
    },
  });
}

export function useRetryEvaluation(answerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (USE_STUB_BE) return { answerId, status: "evaluating" };
      return apiRequest<{ answerId: string; status: string }>(
        `/api/answers/${answerId}/evaluation/retry`,
        { method: "POST" }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evaluation(answerId) });
    },
  });
}

export function useReportCorrection(answerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { correctionId: string; reason?: string }) => {
      if (USE_STUB_BE) {
        reportedIds.add(input.correctionId);
        return { id: input.correctionId, status: "reported" as const };
      }
      return apiRequest<Pick<CorrectionDTO, "id" | "status">>(
        `/api/corrections/${input.correctionId}/report`,
        {
          method: "POST",
          body: JSON.stringify({ reason: input.reason }),
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.evaluation(answerId) });
    },
  });
}
