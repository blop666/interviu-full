"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { CareerSuggestionsDTO, CareerSuggestionsRequest } from "@/types/career";

export function useSavedCareerSuggestions(profileId: string) {
  return useQuery<CareerSuggestionsDTO | null>({
    queryKey: queryKeys.careerSuggestions(profileId),
    enabled: Boolean(profileId),
    staleTime: 5 * 60_000,
    queryFn: async () => {
      if (USE_STUB_BE) return null;
      return apiRequest<CareerSuggestionsDTO | null>("/api/career/suggestions");
    },
  });
}

export function useCareerSuggestions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CareerSuggestionsRequest) => {
      if (USE_STUB_BE) {
        return {
          isEstimation: true,
          disclaimerId:
            "Saran ini disusun berdasarkan isi CV Anda sebagai inspirasi latihan, bukan tes bakat resmi.",
          suggestions: [
            {
              id: "sug_1",
              roleTitle: "Frontend Developer Intern",
              rationaleId:
                "Sesuai dengan pengalaman proyek dashboard React & TypeScript saat PKL pada CV Anda.",
              matchedFacts: ["React", "TypeScript", "PKL PT Contoh Digital"],
              suggestedTargetLang: "en-US",
              sampleJobSummary:
                "Membantu membangun komponen antarmuka web responsif menggunakan React dan TypeScript.",
            },
            {
              id: "sug_2",
              roleTitle: "Junior Web UI Implementer",
              rationaleId:
                "Cocok dengan latar belakang SMK RPL dan keahlian HTML & CSS Anda.",
              matchedFacts: ["HTML & CSS", "SMK Negeri 1 RPL"],
              suggestedTargetLang: "en-US",
              sampleJobSummary:
                "Mengimplementasikan desain antarmuka web menjadi halaman responsif dengan HTML, CSS, dan Git.",
            },
          ],
        } satisfies CareerSuggestionsDTO;
      }

      return apiRequest<CareerSuggestionsDTO>("/api/career/suggestions", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (data, variables) => {
      queryClient.setQueryData(
        queryKeys.careerSuggestions(variables.profileId),
        data,
      );
    },
  });
}
