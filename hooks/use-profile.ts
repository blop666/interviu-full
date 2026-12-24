"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { ProfileDTO, UpdateProfileRequest } from "@/types/profile";

let stubProfile: ProfileDTO | null = {
  id: "prof-stub-001",
  headline: "Siswi SMK Rekayasa Perangkat Lunak",
  summary:
    "Berpengalaman membangun proyek antarmuka web dengan React, TypeScript, dan Tailwind CSS selama praktik kerja lapangan.",
  skills: ["React", "TypeScript", "HTML & CSS", "Git"],
  experiences: [
    {
      role: "Praktik Kerja Lapangan (Frontend)",
      organization: "PT Contoh Digital",
      period: "Jul–Okt 2026",
      highlights: ["Membangun komponen dashboard responsif", "Kolaborasi dengan tim desain"],
    },
  ],
  education: [
    {
      institution: "SMK Negeri 1",
      degreeOrMajor: "Rekayasa Perangkat Lunak",
      period: "2024–2027",
    },
  ],
  languages: [{ name: "Bahasa Inggris", selfLevel: "Menengah" }],
  defaultTargetLang: "en-US",
  defaultMode: "practice",
  isConfirmed: false,
  updatedAt: new Date().toISOString(),
};

export function useProfile(userId: string) {
  return useQuery({
    queryKey: queryKeys.profile(userId),
    enabled: Boolean(userId),
    staleTime: 5 * 60_000,
    queryFn: async () => {
      if (USE_STUB_BE) return stubProfile;
      return apiRequest<ProfileDTO | null>("/api/profile");
    },
  });
}

export function useExtractProfile(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (documentId: string) => {
      if (USE_STUB_BE) {
        stubProfile = {
          ...(stubProfile ?? {
            id: "prof-stub-001",
            headline: "Kandidat Terverifikasi",
            summary: "Profil hasil ekstraksi CV.",
            skills: ["Komunikasi", "Kerja Tim"],
            experiences: [],
            education: [],
            languages: [],
            defaultTargetLang: "en-US",
            defaultMode: "practice",
          }),
          isConfirmed: false,
          updatedAt: new Date().toISOString(),
        };
        return stubProfile;
      }
      return apiRequest<ProfileDTO>("/api/profile/extract", {
        method: "POST",
        body: JSON.stringify({ documentId }),
      });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.profile(userId), data);
    },
  });
}

export function useUpdateProfile(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateProfileRequest) => {
      if (USE_STUB_BE) {
        stubProfile = {
          ...(stubProfile as ProfileDTO),
          ...payload,
          updatedAt: new Date().toISOString(),
        };
        return stubProfile;
      }
      return apiRequest<ProfileDTO>("/api/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.profile(userId), data);
    },
  });
}
