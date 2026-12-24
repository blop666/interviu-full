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

/* ---------------------------------------------------------------------------
 * Alias kompatibilitas FE.
 *
 * Repo ini monorepo: FE dan BE membaca satu `types/` yang sama
 * (00_CODEBASE.md §3.2 aturan 3 - tidak boleh ada tipe duplikat).
 * Alias di bawah menjaga penamaan lama FE tanpa membuat tipe baru.
 * ------------------------------------------------------------------------- */

/** Isi objek galat di dalam amplop `error`. */
export type ApiErrorDetail = ApiErrorBody["error"];

/** Amplop galat. Alias lama FE untuk `ApiErrorBody`. */
export type ApiErrorResponse = ApiErrorBody;

/** Daftar berkursor. Alias lama FE untuk `CursorPage`. */
export type PaginatedList<T> = CursorPage<T>;

/**
 * Galat sisi klien.
 *
 * Dibangun `lib/api-client.ts` dari amplop galat BE supaya FE bisa
 * menampilkan `message` dan menyimpan `requestId` untuk dukungan.
 */
export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: Record<string, string[]>;
  readonly requestId: string;

  constructor(status: number, body: ApiErrorDetail) {
    super(body.message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = body.code;
    this.fieldErrors = body.fieldErrors;
    this.requestId = body.requestId;
  }
}
