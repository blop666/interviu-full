/** Kode galat standar lintas modul (00_CODEBASE.md §4). */
export const API_ERROR_CODES = [
  "VALIDATION_ERROR",
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "CONSENT_REQUIRED",
  "NOT_FOUND",
  "CONFLICT",
  "SESSION_STATE_INVALID",
  "PAYLOAD_TOO_LARGE",
  "RATE_LIMITED",
  "QUOTA_EXCEEDED",
  "EXTRACTION_FAILED",
  "JOB_FETCH_FAILED",
  "EVALUATION_INVALID_OUTPUT",
  "PROVIDER_UNAVAILABLE",
  "INTERNAL_ERROR",
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export type ApiSuccess<T> = {
  data: T;
  meta?: {
    requestId: string;
    nextCursor?: string | null;
  };
};

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode;
    message: string;
    fieldErrors?: Record<string, string[]>;
    requestId: string;
  };
};

export type ApiResponse<T> = ApiSuccess<T> | ApiErrorBody;

export type DeleteResponse = {
  deleted: boolean;
  id: string;
};

export type CursorPage<T> = {
  items: T[];
  nextCursor: string | null;
};
