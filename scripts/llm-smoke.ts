/**
 * Skrip smoke test untuk penyedia LLM (FR-OPS-BE-004).
 *
 * Menjawab tiga pertanyaan:
 *  1. Apakah `response_format: { type: "json_object" }` diterima penyedia?
 *  2. Apakah keluarannya lolos validasi Zod (skema yang dipakai produksi)?
 *  3. Apakah `response_format: { type: "json_schema" }` juga didukung?
 *     (hanya dilaporkan — KODE TIDAK diubah diam-diam oleh skrip ini)
 *
 * Jalankan: `npm run llm:smoke`
 * Exit code 0 hanya bila langkah 1 dan 2 lolos.
 */
import { config as loadEnvFile } from "dotenv";

loadEnvFile({ path: ".env.local" });
loadEnvFile({ path: ".env" });

const { env } = await import("../lib/env");
const { extractJsonPayload } = await import("../lib/providers/llm/json");
const { jobAnalysisSchema } = await import("../lib/domain/job");
const { ANALYZE_JOB_SYSTEM, buildAnalyzeJobUser } = await import(
  "../lib/prompts/analyze-job"
);

type SmokeStep = {
  name: string;
  ok: boolean;
  detail: string;
};

const steps: SmokeStep[] = [];

function record(step: SmokeStep): void {
  steps.push(step);
  const marker = step.ok ? "PASS" : "FAIL";
  console.log(`[${marker}] ${step.name}`);
  console.log(`       ${step.detail}`);
}

const ENDPOINT = `${env.LLM_BASE_URL.replace(/\/+$/, "")}/chat/completions`;

/**
 * Smoke test memakai prompt dan skema PRODUCTION, bukan prompt buatan sendiri.
 * Kalau prompt-nya berbeda dari produksi, hasil smoke test tidak berarti apa-apa
 * untuk alur yang benar-benar dipakai pengguna.
 */
const JOB_TEXT = [
  "We are looking for a Frontend Engineering Intern at PT Contoh Global.",
  "Requirements: React, TypeScript, English written communication.",
  "Nice to have: Git, Figma.",
].join(" ");

const USER_PROMPT = buildAnalyzeJobUser(JOB_TEXT);

async function callModel(
  model: string,
  responseFormat: Record<string, unknown>,
): Promise<{ status: number; body: string; raw: string }> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.LLM_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: ANALYZE_JOB_SYSTEM,
        },
        { role: "user", content: USER_PROMPT },
      ],
      temperature: 0,
      response_format: responseFormat,
    }),
    signal: AbortSignal.timeout(env.LLM_TIMEOUT_MS),
  });

  const raw = await response.text();
  return { status: response.status, body: raw, raw };
}

function summarize(raw: string): string {
  const trimmed = raw.trim();
  return trimmed.length > 400 ? `${trimmed.slice(0, 400)}…` : trimmed;
}

async function runJsonObjectCheck(model: string) {
  try {
    const response = await callModel(model, { type: "json_object" });

    if (response.status !== 200) {
      record({
        name: `response_format json_object diterima (${model})`,
        ok: false,
        detail: `HTTP ${response.status} — ${summarize(response.body)}`,
      });
      return null;
    }

    let content = "";
    try {
      const parsed = JSON.parse(response.body) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      content = parsed.choices?.[0]?.message?.content ?? "";
    } catch {
      record({
        name: `response_format json_object diterima (${model})`,
        ok: false,
        detail: `Respons tidak dapat di-parse: ${summarize(response.body)}`,
      });
      return null;
    }

    record({
      name: `response_format json_object diterima (${model})`,
      ok: true,
      detail: `HTTP 200, panjang keluaran ${content.length} karakter`,
    });

    const payload = extractJsonPayload(content);
    if (payload === undefined) {
      record({
        name: `keluaran dapat dibaca sebagai JSON (${model})`,
        ok: false,
        detail: `Keluaran bukan JSON: ${summarize(content)}`,
      });
      return null;
    }

    record({
      name: `keluaran dapat dibaca sebagai JSON (${model})`,
      ok: true,
      detail: `JSON valid, kunci: ${Object.keys(payload as object).join(", ")}`,
    });

    const validated = jobAnalysisSchema.safeParse(payload);
    if (!validated.success) {
      record({
        name: `keluaran lolos validasi Zod (${model})`,
        ok: false,
        detail: validated.error.issues
          .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
          .join("; "),
      });
      return null;
    }

    record({
      name: `keluaran lolos validasi Zod (${model})`,
      ok: true,
      detail: `roleTitle="${validated.data.roleTitle}", requirements=${validated.data.requirements.length} butir`,
    });

    return validated.data;
  } catch (error) {
    record({
      name: `response_format json_object diterima (${model})`,
      ok: false,
      detail: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

async function runJsonSchemaCheck(model: string) {
  try {
    const response = await callModel(model, {
      type: "json_schema",
      json_schema: {
        name: "job_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            roleTitle: { type: "string" },
          },
          required: ["roleTitle"],
          additionalProperties: false,
        },
      },
    });

    if (response.status === 200) {
      record({
        name: `response_format json_schema didukung (${model}) — informasi saja`,
        ok: true,
        detail:
          "HTTP 200. Mode json_schema TIDAK diaktifkan di kode; tetap pakai json_object + validasi Zod.",
      });
      return;
    }

    record({
      name: `response_format json_schema didukung (${model}) — informasi saja`,
      ok: false,
      detail: `HTTP ${response.status} — ${summarize(response.body)}`,
    });
  } catch (error) {
    record({
      name: `response_format json_schema didukung (${model}) — informasi saja`,
      ok: false,
      detail: error instanceof Error ? error.message : String(error),
    });
  }
}

console.log("=== InterviU — LLM smoke test ===");
console.log(`base URL : ${env.LLM_BASE_URL}`);
console.log(`primary  : ${env.LLM_MODEL_PRIMARY}`);
console.log(`fallback : ${env.LLM_MODEL_FALLBACK}`);
console.log("");

const primary = await runJsonObjectCheck(env.LLM_MODEL_PRIMARY);

if (!primary) {
  console.log("");
  console.log("Model primary gagal — mencoba model fallback.");
  await runJsonObjectCheck(env.LLM_MODEL_FALLBACK);
}

console.log("");
await runJsonSchemaCheck(env.LLM_MODEL_PRIMARY);

const required = steps.filter((step) => !step.name.includes("json_schema"));
const failed = required.filter((step) => !step.ok);

console.log("");
console.log("=== Ringkasan ===");
console.log(`${required.length - failed.length}/${required.length} pemeriksaan wajib lolos.`);

if (failed.length > 0) {
  console.log("");
  console.log("Ada pemeriksaan wajib yang gagal. Lihat detail di atas.");
  process.exit(1);
}

console.log("Smoke test hijau.");
