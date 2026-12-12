"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type {
  DeleteAccountRequest,
  UpdateAccountRequest,
  UserSettingsDTO,
} from "@/types/settings";

let stubSettings: UserSettingsDTO = {
  id: "stub-user-001",
  name: "Rani Putri",
  email: "rani@example.com",
  role: "LEARNER",
  preferredUiLang: "id",
  defaultTargetLang: "en-US",
  defaultMode: "practice",
  consent: {
    status: "granted",
    version: "2026-12-v1",
    grantedAt: "2026-12-11T12:00:00.000Z",
  },
};

export function useSettings(userId: string) {
  return useQuery({
    queryKey: queryKeys.settings(userId),
    enabled: Boolean(userId),
    staleTime: 60_000,
    queryFn: async () => {
      if (USE_STUB_BE) return stubSettings;
      return apiRequest<UserSettingsDTO>("/api/me/settings");
    },
  });
}

export function useUpdateSettings(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateAccountRequest) => {
      if (USE_STUB_BE) {
        stubSettings = { ...stubSettings, ...payload };
        return stubSettings;
      }
      return apiRequest<UserSettingsDTO>("/api/me/settings", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.settings(userId), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}

export function useRevokeConsent(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (USE_STUB_BE) {
        stubSettings = {
          ...stubSettings,
          consent: { ...stubSettings.consent, status: "revoked" },
        };
        return { status: "revoked" };
      }
      return apiRequest<{ status: string }>("/api/me/consent/revoke", {
        method: "POST",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.settings(userId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: DeleteAccountRequest) => {
      if (USE_STUB_BE) return { deleted: true };
      return apiRequest<{ deleted: boolean }>("/api/me", {
        method: "DELETE",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}
