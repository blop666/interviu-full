import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const state = vi.hoisted(() => ({
  aiRunRows: [] as Array<{ status: string; errorCode: string | null }>,
  providerCalls: [] as string[],
  providerTimeouts: [] as number[],
  responses: new Map<string, string>(),
  queuedResponses: [] as string[],
  systemPrompts: [] as string[],
}));

vi.mock("@/lib/env", () => ({
  env: {
    DEMO_ONLY: false,
    LLM_PROVIDER_MODE: "live",
    LLM_MODEL_PRIMARY: "model-primary",
    LLM_MODEL_FALLBACK: "model-fallback",
    LLM_TIMEOUT_MS: 45_000,
    LLM_TOTAL_TIMEOUT_MS: 55_000,
  },
}));

vi.mock("@/lib/db", () => ({
  db: {
    insert: () => ({
      values: async (row: { status: string; errorCode: string | null }) => {
        state.aiRunRows.push(row);
      },
    }),
  },
}));

vi.mock("@/lib/quota/usage", () => ({
  consumeAiCallQuota: async () => 1,
  consumeGlobalTokens: async () => undefined,
}));

vi.mock("@/lib/providers/llm/openai-compatible", () => ({
  callOpenAICompatible: async (
    model: string,
    options: {
      messages: Array<{ role: string; content: string }>;
      timeoutMs?: number;
    },
  ) => {
    state.providerCalls.push(model);
    state.systemPrompts.push(options.messages[0]?.content ?? "");
    state.providerTimeouts.push(options.timeoutMs ?? 0);
    const queued = state.queuedResponses.shift();
    return {
      provider: "test",
      model,
      rawContent: queued ?? state.responses.get(model) ?? "{}",
      tokensIn: 10,
      tokensOut: 10,
      latencyMs: 5,
    };
  },
}));

const schema = z.object({
  headline: z.string().nullable(),
  skills: z.array(z.string()),
});

const emptyPayload = JSON.stringify({ headline: null, skills: [] });
const filledPayload = JSON.stringify({ headline: "Developer", skills: ["HTML"] });

async function loadGateway() {
  const mod = await import("@/lib/providers/llm/gateway");
  return mod.runStructuredJson;
}

describe("gateway LLM", () => {
  beforeEach(() => {
    state.aiRunRows.length = 0;
    state.providerCalls.length = 0;
    state.providerTimeouts.length = 0;
    state.systemPrompts.length = 0;
    state.queuedResponses.length = 0;
    state.responses.clear();
  });

  it("menerima keluaran bermakna dari model primary", async () => {
    state.responses.set("model-primary", filledPayload);
    const runStructuredJson = await loadGateway();
    const result = await runStructuredJson({
      component: "extract-profile",
      system: "sistem",
      user: "pengguna",
      schema,
    });
    expect(result).toEqual({ headline: "Developer", skills: ["HTML"] });
    expect(state.providerCalls).toEqual(["model-primary"]);
    expect(state.aiRunRows.at(-1)?.status).toBe("success");
  });

  it("mencoba model fallback saat keluaran kosong tetapi bentuknya benar", async () => {
    state.responses.set("model-primary", emptyPayload);
    state.responses.set("model-fallback", filledPayload);
    const runStructuredJson = await loadGateway();
    const result = await runStructuredJson({
      component: "extract-profile",
      system: "sistem",
      user: "pengguna",
      schema,
      isMeaningful: (data) => data.skills.length > 0,
    });
    expect(result).toEqual({ headline: "Developer", skills: ["HTML"] });
    expect(state.providerCalls).toEqual(["model-primary", "model-fallback"]);
    expect(state.aiRunRows[0]).toMatchObject({
      status: "invalid_output",
      errorCode: "EMPTY_OUTPUT",
    });
    expect(state.aiRunRows.at(-1)?.status).toBe("success");
  });

  it("mencoba model fallback saat skema tidak cocok", async () => {
    state.responses.set("model-primary", JSON.stringify({ skills: "bukan array" }));
    state.responses.set("model-fallback", filledPayload);
    const runStructuredJson = await loadGateway();
    const result = await runStructuredJson({
      component: "extract-profile",
      system: "sistem",
      user: "pengguna",
      schema,
    });
    expect(result).toEqual({ headline: "Developer", skills: ["HTML"] });
    expect(state.aiRunRows[0]).toMatchObject({
      status: "invalid_output",
      errorCode: expect.stringContaining("SCHEMA_MISMATCH"),
    });
  });

  it("melempar EVALUATION_INVALID_OUTPUT bila semua percobaan gagal", async () => {
    state.responses.set("model-primary", "bukan json sama sekali");
    state.responses.set("model-fallback", emptyPayload);
    const runStructuredJson = await loadGateway();
    await expect(
      runStructuredJson({
        component: "extract-profile",
        system: "sistem",
        user: "pengguna",
        schema,
        isMeaningful: (data) => data.skills.length > 0,
      }),
    ).rejects.toMatchObject({ code: "EVALUATION_INVALID_OUTPUT" });
    expect(state.providerCalls).toEqual(["model-primary", "model-fallback"]);
  });

  it("menambahkan instruksi perbaikan pada percobaan kedua", async () => {
    state.responses.set("model-primary", "bukan json sama sekali");
    state.responses.set("model-fallback", filledPayload);
    const runStructuredJson = await loadGateway();
    await runStructuredJson({
      component: "extract-profile",
      system: "SYSTEM-ORIGINAL",
      user: "pengguna",
      schema,
    });
    expect(state.systemPrompts[0]).toBe("SYSTEM-ORIGINAL");
    expect(state.systemPrompts[1]).toContain("SYSTEM-ORIGINAL");
    expect(state.systemPrompts[1]).toContain("JSON");
  });

  it("berhenti setelah dua percobaan - tidak ada percobaan ketiga", async () => {
    state.queuedResponses.push(
      "bukan json", // call 1: primary, no repair -> fails
      JSON.stringify({ headline: "Developer", skills: "bukan array" }), // call 2: fallback, repair -> fails schema
      filledPayload, // call 3: fallback, no repair -> succeeds
    );

    const runStructuredJson = await loadGateway();
    await expect(
      runStructuredJson({
        component: "extract-profile",
        system: "SYSTEM-ORIGINAL",
        user: "pengguna",
        schema,
      }),
    ).rejects.toMatchObject({ code: "EVALUATION_INVALID_OUTPUT" });

    // Percobaan ketiga dihapus (EXEC-018): hanya dua panggilan LLM per
    // permintaan, jadi penantian pengguna tidak berlipat.
    expect(state.providerCalls).toEqual(["model-primary", "model-fallback"]);
    expect(state.systemPrompts[0]).toBe("SYSTEM-ORIGINAL");
    expect(state.systemPrompts[1]).toContain("JSON");
  });

  it("menyisakan budget waktu untuk percobaan kedua (tidak kelaparan)", async () => {
    state.responses.set("model-primary", "bukan json sama sekali");
    state.responses.set("model-fallback", filledPayload);

    const runStructuredJson = await loadGateway();
    await runStructuredJson({
      component: "extract-profile",
      system: "sistem",
      user: "pengguna",
      schema,
    });

    // Percobaan pertama TIDAK boleh memakai seluruh budget: minimal
    // 30.000 ms wajib disimpan untuk percobaan fallback, karena model
    // cadangan memang butuh ~30 detik (EXEC-018/EXEC-019).
    const first = state.providerTimeouts[0];
    const second = state.providerTimeouts[1];

    expect(first).toBeLessThanOrEqual(25_000);
    expect(second).toBeGreaterThanOrEqual(30_000);
  });
});
