import { describe, expect, it } from "vitest";

import {
  jobAnalysisSchema,
  normalizeDetectedLanguage,
  normalizeTargetLang,
} from "@/lib/domain/job";

describe("normalisasi bahasa lowongan", () => {
  it("memetakan alias ke nilai enum kanonik", () => {
    expect(normalizeDetectedLanguage("English")).toBe("en");
    expect(normalizeDetectedLanguage("deutsch")).toBe("de");
    expect(normalizeDetectedLanguage("Japanese")).toBe("ja");
    expect(normalizeDetectedLanguage("Indonesian")).toBe("id");
  });
  it("menangani beda huruf besar dan separator", () => {
    expect(normalizeDetectedLanguage("EN")).toBe("en");
    expect(normalizeDetectedLanguage("en_US")).toBe("en");
    expect(normalizeTargetLang("en_US")).toBe("en-US");
    expect(normalizeTargetLang("EN-US")).toBe("en-US");
  });
  it("menjadi other untuk nilai tak dikenal", () => {
    expect(normalizeDetectedLanguage("klingon")).toBe("other");
    expect(normalizeDetectedLanguage("")).toBe("other");
    expect(normalizeDetectedLanguage(undefined)).toBe("other");
  });
  it("memetakan alias bahasa target", () => {
    expect(normalizeTargetLang("English")).toBe("en-US");
    expect(normalizeTargetLang("german")).toBe("de-DE");
    expect(normalizeTargetLang("japanese")).toBe("ja-JP");
  });
  it("menjadi null untuk bahasa target yang tak dikenal", () => {
    expect(normalizeTargetLang("klingon")).toBeNull();
    expect(normalizeTargetLang("")).toBeNull();
    expect(normalizeTargetLang(undefined)).toBeNull();
  });
});

describe("skema analisis lowongan", () => {
  it("menerima keluaran LLM dengan alias bahasa", () => {
    const result = jobAnalysisSchema.safeParse({
      roleTitle: "Frontend Engineering Intern",
      companyName: "PT Contoh Global",
      detectedLanguage: "English",
      suggestedTargetLang: "English",
      requirements: ["React"],
      niceToHave: ["Git"],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.detectedLanguage).toBe("en");
      expect(result.data.suggestedTargetLang).toBe("en-US");
    }
  });
  it("menerima suggestedTargetLang null", () => {
    const result = jobAnalysisSchema.safeParse({
      roleTitle: "Frontend Engineering Intern",
      companyName: null,
      detectedLanguage: "en",
      suggestedTargetLang: null,
      requirements: [],
      niceToHave: [],
    });
    expect(result.success).toBe(true);
  });
  it("tetap menolak roleTitle kosong", () => {
    const result = jobAnalysisSchema.safeParse({
      roleTitle: "   ",
      detectedLanguage: "en",
      suggestedTargetLang: null,
      requirements: [],
      niceToHave: [],
    });
    expect(result.success).toBe(false);
  });
});
