import { ApiClientError, type ApiErrorResponse, type ApiSuccess } from "@/types/api";

type SystemEventType = "auth:expired" | "quota:exceeded" | "consent:required";

const listeners = new Map<SystemEventType, Set<() => void>>();

export function subscribeSystemEvent(event: SystemEventType, cb: () => void) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event)!.add(cb);
  return () => {
    listeners.get(event)?.delete(cb);
  };
}

function emitSystemEvent(event: SystemEventType) {
  listeners.get(event)?.forEach((cb) => cb());
}

/**
 * Mode stub (data contoh tanpa backend).
 *
 * OPT-IN: stub hanya aktif bila `NEXT_PUBLIC_USE_STUB_BE` bernilai persis
 * `"true"`. Default-nya backend sungguhan dipakai, supaya build produksi
 * tidak diam-diam memakai data contoh.
 */
export const USE_STUB_BE = process.env.NEXT_PUBLIC_USE_STUB_BE === "true";

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const result = await apiRequestWithMeta<T>(path, options);
  return result.data;
}

export async function apiRequestWithMeta<T>(
  path: string,
  options: RequestInit = {},
): Promise<{ data: T; headers: Headers }> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: "include",
  });

  const contentType = res.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");

  if (!res.ok) {
    const parsed = isJson ? ((await res.json()) as Partial<ApiErrorResponse>) : null;
    const errorBody = parsed?.error ?? {
      code: res.status === 401 ? "UNAUTHENTICATED" : "INTERNAL_ERROR",
      message: "Terjadi kendala saat menghubungi server. Silakan coba lagi.",
      requestId: "client_unknown",
    };

    if (res.status === 401 && !path.startsWith("/api/auth/")) {
      emitSystemEvent("auth:expired");
    } else if (errorBody.code === "QUOTA_EXCEEDED" || res.status === 429) {
      if (errorBody.code === "QUOTA_EXCEEDED") emitSystemEvent("quota:exceeded");
    } else if (errorBody.code === "CONSENT_REQUIRED") {
      emitSystemEvent("consent:required");
    }

    const error = new ApiClientError(res.status, errorBody);
    if (process.env.NODE_ENV !== "production") {
      console.warn("[interviu] API request gagal", {
        path,
        status: res.status,
        code: errorBody.code,
        message: errorBody.message,
        requestId: errorBody.requestId,
        fieldErrors: errorBody.fieldErrors,
      });
    }
    throw error;
  }

  if (!isJson) {
    return { data: (await res.blob()) as unknown as T, headers: res.headers };
  }

  const json = (await res.json()) as ApiSuccess<T>;
  return { data: json.data, headers: res.headers };
}
