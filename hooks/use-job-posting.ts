"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { CreateJobPostingRequest, JobPostingDTO } from "@/types/job";

const STUB_JOB: JobPostingDTO = {
  id: "job-stub-001",
  sourceType: "paste",
  sourceUrl: null,
  roleTitle: "Frontend Engineering Intern",
  companyName: "PT Contoh Global",
  detectedLanguage: "en",
  suggestedTargetLang: "en-US",
  requirements: [
    "Dasar React dan TypeScript",
    "Mampu berkomunikasi dalam Bahasa Inggris",
  ],
  niceToHave: ["Git", "Tailwind CSS"],
  status: "fetched",
  createdAt: new Date().toISOString(),
};

export function useAnalyzeJob() {
  return useMutation({
    mutationFn: async (payload: CreateJobPostingRequest) => {
      if (USE_STUB_BE) {
        return {
          ...STUB_JOB,
          sourceType: payload.url ? "url" : "paste",
          sourceUrl: payload.url ?? null,
        } satisfies JobPostingDTO;
      }
      return apiRequest<JobPostingDTO>("/api/job-postings", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
  });
}

export function useJobPosting(jobId?: string | null) {
  return useQuery({
    queryKey: queryKeys.jobPosting(jobId ?? ""),
    enabled: Boolean(jobId),
    staleTime: 5 * 60_000,
    queryFn: async () => {
      if (USE_STUB_BE) return STUB_JOB;
      return apiRequest<JobPostingDTO>(`/api/job-postings/${jobId}`);
    },
  });
}
