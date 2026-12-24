import { env } from "@/lib/env";
import {
  ProviderError,
  type LLMCallOptions,
  type LLMCallResult,
} from "@/lib/providers/llm/types";

type ChatCompletionResponse = {
  choices?: Array<{ message?: { content?: string } }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number };
  error?: { message?: string };
};

/**
 * Adapter OpenAI-compatible untuk aerolink
 * (`https://cgapi.aerolink.lat/v1`).
 *
 * Satu-satunya tempat yang boleh memanggil HTTP vendor (BR-OPS-004).
 * Body sengaja dibuat minimal: `max_completion_tokens` hanya dikirim bila
 * env `LLM_MAX_OUTPUT_TOKENS` diisi, karena beberapa model menolak
 * parameter `max_tokens` lama.
 */
export async function callOpenAICompatible(
  model: string,
  options: LLMCallOptions,
): Promise<LLMCallResult> {
  const endpoint = `${env.LLM_BASE_URL.replace(/\/+$/, "")}/chat/completions`;
  const body: Record<string, unknown> = {
    model,
    messages: options.messages,
  };

  if (options.json) {
    body.response_format = { type: "json_object" };
  }

  // Provider ini memakai model penalaran (gpt-6-luna). Tanpa batas penalaran
  // eksplisit, satu panggilan bisa memakan 50-70 detik dan melewati
  // `LLM_TIMEOUT_MS`. `low` memangkas latensi menjadi +/- 15 detik.
  if (env.LLM_REASONING_EFFORT) {
    body.reasoning_effort = env.LLM_REASONING_EFFORT;
  }

  const maxOutputTokens = options.maxOutputTokens ?? env.LLM_MAX_OUTPUT_TOKENS;
  if (maxOutputTokens) {
    body.max_completion_tokens = maxOutputTokens;
  }

  const startedAt = Date.now();
  let response: Response;

  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.LLM_API_KEY}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(options.timeoutMs ?? env.LLM_TIMEOUT_MS),
    });
  } catch (error) {
    throw new ProviderError(
      "Tidak dapat menghubungi penyedia LLM.",
      undefined,
      error instanceof Error ? error.message : "unknown",
    );
  }

  if (!response.ok) {
    const raw = await response.text().catch(() => "");
    throw new ProviderError(
      `Penyedia LLM menolak permintaan (HTTP ${response.status}).`,
      response.status,
      raw.slice(0, 300),
    );
  }

  let payload: ChatCompletionResponse;
  try {
    payload = (await response.json()) as ChatCompletionResponse;
  } catch {
    throw new ProviderError("Respons LLM tidak dapat dibaca.");
  }

  const rawContent = payload.choices?.[0]?.message?.content ?? "";

  return {
    provider: "aerolink",
    model,
    rawContent,
    tokensIn: payload.usage?.prompt_tokens ?? 0,
    tokensOut: payload.usage?.completion_tokens ?? 0,
    latencyMs: Date.now() - startedAt,
  };
}
