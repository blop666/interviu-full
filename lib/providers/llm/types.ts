export type LLMMessageRole = "system" | "user" | "assistant";

export type LLMMessage = {
  role: LLMMessageRole;
  content: string;
};

export type LLMCallOptions = {
  /** Nama komponen untuk pencatatan ai_runs, mis. "extract-profile". */
  component: string;
  messages: LLMMessage[];
  /** Minta keluaran JSON object. */
  json?: boolean;
  maxOutputTokens?: number;
  userId?: string | null;
  sessionId?: string | null;
  timeoutMs?: number;
};

export type LLMCallResult = {
  provider: string;
  model: string;
  rawContent: string;
  tokensIn: number;
  tokensOut: number;
  latencyMs: number;
};

export interface LLMProvider {
  readonly name: string;
  complete(model: string, options: LLMCallOptions): Promise<LLMCallResult>;
}

export class ProviderError extends Error {
  readonly status?: number;
  readonly detail?: string;

  constructor(message: string, status?: number, detail?: string) {
    super(message);
    this.name = "ProviderError";
    this.status = status;
    this.detail = detail;
  }
}
