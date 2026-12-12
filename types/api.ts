export interface ApiSuccess<T> {
  data: T;
  meta?: {
    requestId: string;
    nextCursor?: string | null;
  };
}

export interface ApiErrorBody {
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
  requestId: string;
}

export interface ApiErrorResponse {
  error: ApiErrorBody;
}

export interface PaginatedList<T> {
  items: T[];
  nextCursor: string | null;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors?: Record<string, string[]>;
  readonly requestId: string;

  constructor(status: number, body: ApiErrorBody) {
    super(body.message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = body.code;
    this.fieldErrors = body.fieldErrors;
    this.requestId = body.requestId;
  }
}
