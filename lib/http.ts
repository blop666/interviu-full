import { NextResponse } from "next/server";
import { z } from "zod";
import type { ApiErrorCode, ApiSuccess } from "@/types/api";

export const ERROR_STATUS: Record<ApiErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  CONSENT_REQUIRED: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  SESSION_STATE_INVALID: 409,
  PAYLOAD_TOO_LARGE: 413,
  RATE_LIMITED: 429,
  QUOTA_EXCEEDED: 429,
  EXTRACTION_FAILED: 422,
  JOB_FETCH_FAILED: 422,
  EVALUATION_INVALID_OUTPUT: 502,
  PROVIDER_UNAVAILABLE: 502,
  INTERNAL_ERROR: 500,
};

export class HttpError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(
    code: ApiErrorCode,
    message: string,
    options?: { status?: number; fieldErrors?: Record<string, string[]> },
  ) {
    super(message);
    this.name = "HttpError";
    this.code = code;
    this.status = options?.status ?? ERROR_STATUS[code];
    this.fieldErrors = options?.fieldErrors;
  }
}

/** ID permintaan singkat, aman ditampilkan ke pengguna untuk dukungan. */
export function newRequestId(): string {
  return `req_${crypto.randomUUID().replace(/-/g, "")}`;
}

export function ok<T>(
  data: T,
  options?: {
    status?: number;
    requestId?: string;
    nextCursor?: string | null;
  },
): NextResponse {
  const requestId = options?.requestId ?? newRequestId();
  const meta: { requestId: string; nextCursor?: string | null } = { requestId };
  if (options?.nextCursor !== undefined) {
    meta.nextCursor = options.nextCursor;
  }

  const body: ApiSuccess<T> = { data, meta };
  return NextResponse.json(body, { status: options?.status ?? 200 });
}

export function fail(
  code: ApiErrorCode,
  message: string,
  options?: {
    status?: number;
    requestId?: string;
    fieldErrors?: Record<string, string[]>;
  },
): NextResponse {
  const requestId = options?.requestId ?? newRequestId();
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(options?.fieldErrors ? { fieldErrors: options.fieldErrors } : {}),
        requestId,
      },
    },
    { status: options?.status ?? ERROR_STATUS[code] },
  );
}

export function zodToHttpError(error: z.ZodError): HttpError {
  const flattened = z.flattenError(error);
  const fieldErrors: Record<string, string[]> = {};
  const rawFieldErrors = flattened.fieldErrors as Record<
    string,
    string[] | undefined
  >;

  for (const [field, messages] of Object.entries(rawFieldErrors)) {
    if (messages && messages.length > 0) {
      fieldErrors[field] = messages;
    }
  }

  const firstMessage =
    flattened.formErrors[0] ??
    Object.values(fieldErrors)[0]?.[0] ??
    "Data yang dikirim tidak valid.";

  return new HttpError("VALIDATION_ERROR", firstMessage, { fieldErrors });
}

export async function parseJsonBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.output<T>> {
  let raw: unknown;

  try {
    raw = await request.json();
  } catch {
    throw new HttpError(
      "VALIDATION_ERROR",
      "Format permintaan tidak valid. Kirim body berupa JSON.",
    );
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw zodToHttpError(parsed.error);
  }

  return parsed.data;
}

/**
 * Ubah error apa pun menjadi respons ApiError yang aman.
 * Detail internal (SQL, stack trace, kunci API) tidak pernah keluar ke client.
 */
export function handleError(error: unknown, requestId?: string): NextResponse {
  if (error instanceof HttpError) {
    return fail(error.code, error.message, {
      status: error.status,
      requestId,
      fieldErrors: error.fieldErrors,
    });
  }

  if (error instanceof z.ZodError) {
    const httpError = zodToHttpError(error);
    return fail(httpError.code, httpError.message, {
      status: httpError.status,
      requestId,
      fieldErrors: httpError.fieldErrors,
    });
  }

  console.error("[interviu] unhandled error", {
    requestId,
    name: error instanceof Error ? error.name : typeof error,
    message: error instanceof Error ? error.message : String(error),
  });

  return fail(
    "INTERNAL_ERROR",
    "Layanan sedang tidak tersedia sementara. Coba lagi sebentar.",
    { requestId },
  );
}

/** Ambil IP klien untuk rate limit. Hanya tebakan kasar, bukan kontrol akses. */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0];
    if (first) return first.trim();
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
