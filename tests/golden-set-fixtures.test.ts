import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { CORRECTION_CATEGORIES } from "@/lib/domain/evaluation";
import { verifyQuoteInAnswer } from "@/lib/verification/quote";

type PlantedError = {
  quote: string;
  category: string;
  reason: string;
};

type GoldenTestCase = {
  id: string;
  topicTitle: string;
  questionText: string;
  answerText: string;
  expected: {
    minContentScore?: number;
    maxContentScore?: number;
    minLanguageScore?: number;
    maxLanguageScore?: number;
    expectedClean?: boolean;
    plantedErrors?: PlantedError[];
  };
};

const LANGUAGES = ["en-US", "de-DE", "ja-JP"] as const;

describe("Golden Set Fixtures (Integritas Statis)", () => {
  for (const lang of LANGUAGES) {
    describe(`Bahasa: ${lang}`, () => {
      const filePath = resolve(process.cwd(), `scripts/golden-set/${lang}.json`);
      const raw = readFileSync(filePath, "utf-8");
      const cases: GoldenTestCase[] = JSON.parse(raw);

      it("memiliki minimal 7 kasus uji", () => {
        expect(cases.length).toBeGreaterThanOrEqual(7);
      });

      it("setiap kasus memiliki id unik dan field wajib terisi", () => {
        const ids = new Set<string>();
        for (const tc of cases) {
          expect(ids.has(tc.id)).toBe(false);
          ids.add(tc.id);

          expect(tc.topicTitle.trim().length).toBeGreaterThan(0);
          expect(tc.questionText.trim().length).toBeGreaterThan(0);
          expect(tc.answerText.trim().length).toBeGreaterThan(0);
        }
      });

      it("seluruh kutipan error yang ditanam terbukti ada secara verbatim di answerText", () => {
        for (const tc of cases) {
          const planted = tc.expected.plantedErrors ?? [];
          for (const err of planted) {
            expect(err.quote.trim().length).toBeGreaterThanOrEqual(3);
            expect(CORRECTION_CATEGORIES).toContain(err.category);
            expect(err.reason.trim().length).toBeGreaterThan(0);

            // Verifikasi wajib lolos via fungsi produksi BR-EVAL-004
            const matches = verifyQuoteInAnswer(err.quote, tc.answerText);
            expect(
              matches,
              `Kutipan "${err.quote}" pada kasus "${tc.id}" (${lang}) tidak ditemukan di answerText!`,
            ).toBe(true);
          }
        }
      });

      it("kasus expectedClean tidak memiliki plantedErrors", () => {
        for (const tc of cases) {
          if (tc.expected.expectedClean) {
            expect(tc.expected.plantedErrors ?? []).toHaveLength(0);
          }
        }
      });
    });
  }
});
