import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "lib/**/*.test.ts"],
    env: {
      DATABASE_URL:
        "postgres://postgres:postgres@127.0.0.1:5432/interviu_test",
      AUTH_SECRET: "test-only-secret-value-that-is-long-enough-0123456789",
      LLM_BASE_URL: "https://cgapi.aerolink.lat/v1",
      LLM_API_KEY: "test-llm-key",
      LLM_MODEL_PRIMARY: "gpt-6-luna",
      LLM_MODEL_FALLBACK: "gpt-6.1-terra",
      LLM_PROVIDER_MODE: "stub",
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
});
