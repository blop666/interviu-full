import { describe, expect, it } from "vitest";

import { getSampleSession, SAMPLE_LANGUAGES } from "@/lib/demo/sample";

describe("sesi contoh statis", () => {
  it("tersedia untuk 3 bahasa", () => {
    expect(SAMPLE_LANGUAGES).toEqual(["en-US", "de-DE", "ja-JP"]);
  });

  it("selalu menandai dirinya sebagai contoh statis", () => {
    for (const lang of SAMPLE_LANGUAGES) {
      expect(getSampleSession(lang).isStaticSample).toBe(true);
      expect(getSampleSession(lang).targetLang).toBe(lang);
    }
  });

  it("memuat rencana 6 topik dengan jumlah bobot tepat 1.00", () => {
    for (const lang of SAMPLE_LANGUAGES) {
      const topics = getSampleSession(lang).plan.topics;
      expect(topics).toHaveLength(6);
      const total = topics.reduce((sum, topic) => sum + topic.weight, 0);
      expect(total).toBeCloseTo(1, 10);
    }
  });

  it("memuat 6 tinjauan giliran dengan koreksi terverifikasi", () => {
    for (const lang of SAMPLE_LANGUAGES) {
      const turns = getSampleSession(lang).report.turnsReview;
      expect(turns).toHaveLength(6);
      for (const turn of turns) {
        expect(turn.answerText.length).toBeGreaterThan(0);
        expect(turn.contentFeedbackId.length).toBeGreaterThan(0);
        for (const correction of turn.corrections) {
          expect(correction.originalQuote.length).toBeGreaterThan(0);
          expect(correction.suggestedFix.length).toBeGreaterThan(0);
          expect(correction.explanationId.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("menandai pengucapan tidak tersedia untuk de-DE dan ja-JP", () => {
    expect(
      getSampleSession("de-DE").report.pronunciationCard.prosodyStatus,
    ).toBe("not_available");
    expect(
      getSampleSession("ja-JP").report.pronunciationCard.prosodyStatus,
    ).toBe("not_available");
    expect(
      getSampleSession("en-US").report.pronunciationCard.prosodyStatus,
    ).toBe("available");
  });

  it("memakai bahasa Indonesia pada ringkasan dan prioritas", () => {
    for (const lang of SAMPLE_LANGUAGES) {
      const report = getSampleSession(lang).report;
      expect(report.summaryId.length).toBeGreaterThan(0);
      expect(report.topPriorities.length).toBeGreaterThan(0);
      expect(report.topPriorities.length).toBeLessThanOrEqual(3);
    }
  });

  it("fallback ke en-US untuk bahasa yang tidak dikenal", () => {
    const sample = getSampleSession("id-ID" as never);
    expect(sample.targetLang).toBe("en-US");
  });
});
