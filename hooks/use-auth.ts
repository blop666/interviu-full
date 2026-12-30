"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest, USE_STUB_BE } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type {
  AuthUserResponse,
  ConsentRequest,
  DemoLoginRequest,
  LoginRequest,
  RegisterRequest,
} from "@/types/auth";

const STUB_USER: AuthUserResponse = {
  user: {
    id: "stub-user-001",
    name: "Rani Putri",
    email: "rani@example.com",
    role: "LEARNER",
    consentGranted: true,
  },
};

export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    staleTime: 60_000,
    // Jaringan mobile dapat gagal sesaat; satu kegagalan tidak boleh
    // mengunci seluruh flow Setup karena userId akan tetap kosong.
    retry: 2,
    queryFn: async () => {
      if (USE_STUB_BE) return STUB_USER;
      return apiRequest<AuthUserResponse>("/api/auth/me");
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: LoginRequest) => {
      if (USE_STUB_BE) {
        return {
          user: { ...STUB_USER.user, email: payload.email },
        };
      }
      return apiRequest<AuthUserResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me, data);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: RegisterRequest) => {
      if (USE_STUB_BE) {
        return {
          user: {
            ...STUB_USER.user,
            name: payload.name,
            email: payload.email,
            consentGranted: payload.consentAccepted,
          },
        };
      }
      return apiRequest<AuthUserResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me, data);
    },
  });
}

export function useDemoLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: DemoLoginRequest) => {
      if (USE_STUB_BE) {
        return {
          user: {
            id: "stub-judge-001",
            name: "Juri IDN Festival",
            email: "demo-judge@interviu.local",
            role: "DEMO_JUDGE" as const,
            consentGranted: true,
          },
        };
      }
      return apiRequest<AuthUserResponse>("/api/auth/demo", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me, data);
    },
  });
}

export function useGrantConsent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ConsentRequest) => {
      if (USE_STUB_BE) return { consentGranted: true };
      return apiRequest<{ consentGranted: boolean }>("/api/auth/consent", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (USE_STUB_BE) return { loggedOut: true };
      return apiRequest<{ loggedOut: boolean }>("/api/auth/logout", {
        method: "POST",
      });
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}
