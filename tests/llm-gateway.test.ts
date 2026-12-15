import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

const state = vi.hoisted(() => ({
  aiRunRows: [] as Array<{ status: string; errorCode: string | null }>,
  providerCalls: [] as string[],
  responses: new Map<string, string>(),
  systemPrompts: [] as string[],
}));

vi.mock("@/lib/env", () => ({
  env: {
    DEMO_ONLY: false,
    LLM_PROVIDER_MODE: "live",
    LLM_MODEL_PRIMARY: "model-primary",
    LLM_MODEL_FALLBACK: "model-fallback",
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
    options: { messages: Array<{ role: string; content: string }> },
  ) => {
    state.providerCalls.push(model);
    state.systemPrompts.push(options.messages[0]?.content ?? "");
    return {
      provider: "test",
      model,
      rawContent: state.responses.get(model) ?? "{}",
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
    state.systemPrompts.length = 0;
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
      errorCode: "SCHEMA_MISMATCH",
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
});
