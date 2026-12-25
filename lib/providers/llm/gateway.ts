import { z } from "zod";

import { db } from "@/lib/db";
import { aiRuns, type AiRunStatus } from "@/lib/db/schema";
import { env } from "@/lib/env";
import { HttpError } from "@/lib/http";
import { callOpenAICompatible } from "@/lib/providers/llm/openai-compatible";
import { extractJsonPayload } from "@/lib/providers/llm/json";
import { stubProvider } from "@/lib/providers/llm/stub";
import type {
  LLMCallOptions,
  LLMCallResult,
  LLMMessage,
} from "@/lib/providers/llm/types";
import { consumeAiCallQuota, consumeGlobalTokens } from "@/lib/quota/usage";

const REPAIR_INSTRUCTION =
  [
    "PENTING: keluarkan HANYA satu objek JSON valid.",
    "Jangan menulis markdown fence, penjelasan, atau teks apa pun sebelum/sesudah JSON.",
    "Isi setiap field dengan informasi yang benar-benar ada pada data; JANGAN mengembalikan objek kosong (semua null / array kosong) - bila sebuah bagian tidak ada, gunakan array kosong pada field itu saja, tetapi field lain tetap harus terisi.",
    "Pastikan kunci JSON persis sama dengan skema keluaran di atas, tanpa menambah atau mengubah nama kunci.",
  ].join(" ");

export type StructuredRunOptions<T> = {
  component: string;
  system: string;
  user: string;
  schema: z.ZodType<T>;
  userId?: string | null;
  sessionId?: string | null;
  maxOutputTokens?: number;
  /**
   * Pemeriksaan tambahan DI LUAR skema Zod.
   *
   * Zod hanya memastikan "bentuk" data benar. Model kadang mengembalikan
   * objek yang bentuknya sempurna tetapi isinya kosong (semua `null`,
   * semua array kosong) - misalnya saat ia gagal membaca CV. Hasil seperti
   * itu HARUS diperlakukan sebagai keluaran tidak valid agar gateway
   * mencoba model fallback, bukan menyimpan profil kosong tanpa suara.
   */
  isMeaningful?: (data: T) => boolean;
};

const EMPTY_OUTPUT = "EMPTY_OUTPUT";

/**
 * Sisa budget minimum yang wajib disisakan untuk percobaan terakhir.
 *
 * Sebelumnya percobaan pertama boleh memakai hampir seluruh
 * `LLM_TOTAL_TIMEOUT_MS`, sehingga percobaan kedua hanya mendapat sisa
 * beberapa detik dan PASTI gagal. Bukti di produksi: pasangan baris
 * `ai_runs` berstatus `PROVIDER_ERROR` selalu berjarak tepat 5 detik
 * (50.000 - 45.000), artinya fallback tidak pernah sempat berhasil
 * (EXEC-018).
 *
 * Cadangan ini sized untuk model cadangan yang LEBIH LAMBAT:
 * `gpt-5.6-luna` rata-rata 10,6 detik per rencana (benchmark EXEC-019),
 * sedangkan primary `gpt-6.1-terra` rata-rata 8,7 detik.
 * Dengan cadangan 20 detik, model cadangan bisa dipotong sebelum sempat
 * selesai - sehingga pengguna diam-diam memakai rencana cadangan generik,
 * bukan rencana LLM.
 */
const RESERVED_FINAL_ATTEMPT_MS = 30_000;

/** Batas bawah sisa budget sebelum percobaan berikutnya dibuang. */
const MIN_ATTEMPT_BUDGET_MS = 3_000;

async function callProvider(
  model: string,
  options: LLMCallOptions,
): Promise<LLMCallResult> {
  if (env.LLM_PROVIDER_MODE === "stub") {
    return stubProvider.complete(model, options);
  }
  return callOpenAICompatible(model, options);
}

async function logAiRun(params: {
  userId?: string | null;
  sessionId?: string | null;
  component: string;
  provider: string;
  model: string;
  tokensIn: number;
  tokensOut: number;
  latencyMs: number;
  status: AiRunStatus;
  errorCode?: string | null;
}): Promise<void> {
  try {
    await db.insert(aiRuns).values({
      userId: params.userId ?? null,
      sessionId: params.sessionId ?? null,
      component: params.component,
      provider: params.provider,
      model: params.model,
      tokensIn: params.tokensIn,
      tokensOut: params.tokensOut,
      latencyMs: params.latencyMs,
      status: params.status,
      errorCode: params.errorCode ?? null,
    });
  } catch (error) {
    console.error("[interviu] gagal menulis ai_runs", {
      component: params.component,
      reason: error instanceof Error ? error.message : "unknown",
    });
  }
}

/**
 * Gerbang satu pintu ke LLM (BR-OPS-004).
 *
 * Urutan: cek DEMO_ONLY -> cek kuota AI -> percobaan 1 (model primary) ->
 * percobaan 2 (model fallback + instruksi perbaikan) -> bila keduanya
 * gagal: EVALUATION_INVALID_OUTPUT.
 *
 * Dua percobaan, bukan tiga (EXEC-018). Percobaan ketiga pernah memakai
 * model fallback TANPA instruksi perbaikan - padahal percobaan kedua
 * sudah memakai model fallback DENGAN instruksi perbaikan, sehingga
 * percobaan ketiga hanya mengulang permintaan yang hampir pasti gagal
 * dan hanya memperpanjang penantian pengguna.
 *
 * Budget waktu dibagi rata: percobaan pertama menyisakan
 * `RESERVED_FINAL_ATTEMPT_MS` untuk percobaan kedua supaya model
 * fallback selalu punya kesempatan yang nyata.
 *
 * Setiap percobaan menulis satu baris `ai_runs` (metadata saja).
 */
export async function runStructuredJson<T>(
  options: StructuredRunOptions<T>,
): Promise<T> {
  if (env.DEMO_ONLY) {
    throw new HttpError(
      "PROVIDER_UNAVAILABLE",
      "Mode demo sedang aktif: layanan AI dinonaktifkan sementara. Silakan gunakan Sesi Contoh.",
    );
  }

  if (options.userId) {
    await consumeAiCallQuota(options.userId);
  }

  const attempts: Array<{ model: string; repair: boolean }> = [
    { model: env.LLM_MODEL_PRIMARY, repair: false },
    { model: env.LLM_MODEL_FALLBACK, repair: true },
  ];

  const overallStartedAt = Date.now();

  for (const attempt of attempts) {
    const elapsed = Date.now() - overallStartedAt;
    const remainingMs = env.LLM_TOTAL_TIMEOUT_MS - elapsed;
    if (remainingMs < MIN_ATTEMPT_BUDGET_MS) {
      console.warn("[interviu] budget waktu LLM habis sebelum attempt berikutnya", {
        component: options.component,
        model: attempt.model,
        elapsed,
        budget: env.LLM_TOTAL_TIMEOUT_MS,
      });
      break;
    }

    // Percobaan terakhir boleh memakai seluruh sisa budget; percobaan
    // sebelumnya wajib menyisakan waktu untuk percobaan terakhir.
    const isFinalAttempt = attempt === attempts[attempts.length - 1];
    const reservedMs = isFinalAttempt
      ? 0
      : Math.min(
          RESERVED_FINAL_ATTEMPT_MS,
          Math.max(0, remainingMs - MIN_ATTEMPT_BUDGET_MS),
        );
    const attemptTimeoutMs = Math.max(
      MIN_ATTEMPT_BUDGET_MS,
      Math.min(env.LLM_TIMEOUT_MS, remainingMs - reservedMs),
    );

    const messages: LLMMessage[] = [
      { role: "system", content: options.system },
      { role: "user", content: options.user },
    ];

    if (attempt.repair) {
      messages[0] = {
        role: "system",
        content: `${options.system}\n\n${REPAIR_INSTRUCTION}`,
      };
    }

    let result: LLMCallResult;
    try {
      result = await callProvider(attempt.model, {
        component: options.component,
        messages,
        json: true,
        maxOutputTokens: options.maxOutputTokens,
        userId: options.userId ?? null,
        sessionId: options.sessionId ?? null,
        timeoutMs: attemptTimeoutMs,
      });
    } catch (error) {
      await logAiRun({
        userId: options.userId ?? null,
        sessionId: options.sessionId ?? null,
        component: options.component,
        provider: env.LLM_PROVIDER_MODE === "stub" ? "stub" : "aerolink",
        model: attempt.model,
        tokensIn: 0,
        tokensOut: 0,
        latencyMs: 0,
        status: "error",
        errorCode: "PROVIDER_ERROR",
      });
      console.error("[interviu] panggilan LLM gagal", {
        component: options.component,
        model: attempt.model,
        reason: error instanceof Error ? error.message : "unknown",
      });
      continue;
    }

    await consumeGlobalTokens(result.tokensIn + result.tokensOut);

    const payload = extractJsonPayload(result.rawContent);
    if (payload === undefined) {
      await logAiRun({
        userId: options.userId ?? null,
        sessionId: options.sessionId ?? null,
        component: options.component,
        provider: result.provider,
        model: result.model,
        tokensIn: result.tokensIn,
        tokensOut: result.tokensOut,
        latencyMs: result.latencyMs,
        status: "invalid_output",
        errorCode: "NOT_JSON",
      });
      continue;
    }

    const validated = options.schema.safeParse(payload);
    const meaningful =
      validated.success &&
      (options.isMeaningful === undefined || options.isMeaningful(validated.data));

    if (!meaningful) {
      let mismatchCode = "SCHEMA_MISMATCH";
      if (!validated.success) {
        console.warn("[interviu] skema JSON tidak cocok", {
          component: options.component,
          model: attempt.model,
          keys:
            typeof payload === "object" && payload !== null
              ? Object.keys(payload)
              : typeof payload,
          issues: validated.error.issues
            .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
            .slice(0, 5),
        });
        const summary = validated.error.issues
          .map((issue) => issue.path.join(".") || "(root)")
          .filter((v, i, a) => a.indexOf(v) === i)
          .slice(0, 2)
          .join(",");
        if (summary) {
          mismatchCode = `SCHEMA_MISMATCH:${summary}`.slice(0, 50);
        }
      }
      await logAiRun({
        userId: options.userId ?? null,
        sessionId: options.sessionId ?? null,
        component: options.component,
        provider: result.provider,
        model: result.model,
        tokensIn: result.tokensIn,
        tokensOut: result.tokensOut,
        latencyMs: result.latencyMs,
        status: "invalid_output",
        errorCode: validated.success ? EMPTY_OUTPUT : mismatchCode,
      });
      continue;
    }

    await logAiRun({
      userId: options.userId ?? null,
      sessionId: options.sessionId ?? null,
      component: options.component,
      provider: result.provider,
      model: result.model,
      tokensIn: result.tokensIn,
      tokensOut: result.tokensOut,
      latencyMs: result.latencyMs,
      status: "success",
    });

    return validated.data;
  }

  throw new HttpError(
    "EVALUATION_INVALID_OUTPUT",
    "Layanan penilaian sedang tidak dapat memproses data ini. Coba lagi sebentar.",
  );
}
