import { defineConfig } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    ignores: [
      ".next/**",
      ".next-gate/**",
      "node_modules/**",
      "drizzle/**",
      "next-env.d.ts",
      "tes-api/**",
      "ui-libbrary/**",
      "design-refference/**",
    ],
  },
]);
