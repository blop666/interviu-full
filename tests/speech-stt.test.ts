import { describe, expect, it } from "vitest";

import {
  deriveConfidence,
  STT_LANGUAGE_CODES,
} from "@/lib/providers/stt/types";

describe("keyakinan transkripsi turunan", () => {
  it("memetakan bahasa InterviU ke kode ISO-639-1", () => {
    expect(STT_LANGUAGE_CODES["en-US"]).toBe("en");
    expect(STT_LANGUAGE_CODES["de-DE"]).toBe("de");
    expect(STT_LANGUAGE_CODES["ja-JP"]).toBe("ja");
  });

  it("menghasilkan nilai yang sama dengan perhitungan manual", () => {
    // avg_logprob = -0.189, no_speech_prob = 0 -> e^-0.189 = 0.8277
    expect(deriveConfidence({ avgLogprob: -0.189, noSpeechProb: 0 })).toBe(0.828);
    expect(deriveConfidence({ avgLogprob: -0.169, noSpeechProb: 0 })).toBe(0.845);
  });

  it("menurunkan nilai ketika kemungkinan tanpa suara naik", () => {
    const withoutSpeech = deriveConfidence({ avgLogprob: -0.2, noSpeechProb: 0 });
    const withSpeech = deriveConfidence({ avgLogprob: -0.2, noSpeechProb: 0.5 });
    expect(withSpeech).toBeLessThan(withoutSpeech);
  });

  it("selalu berada di rentang 0..1", () => {
    expect(deriveConfidence({ avgLogprob: 0, noSpeechProb: 0 })).toBe(1);
    expect(deriveConfidence({ avgLogprob: -20, noSpeechProb: 1 })).toBe(0);
    expect(deriveConfidence({ avgLogprob: -5, noSpeechProb: 0.5 })).toBeGreaterThanOrEqual(0);
    expect(deriveConfidence({ avgLogprob: -5, noSpeechProb: 0.5 })).toBeLessThanOrEqual(1);
  });

  it("memakai nilai cadangan bila metrik penyedia tidak ada", () => {
    const fallback = deriveConfidence({ avgLogprob: null, noSpeechProb: null });
    expect(fallback).toBeGreaterThan(0);
    expect(fallback).toBeLessThan(1);
  });

  it("menolak nilai NaN atau tak hingga", () => {
    const fallback = deriveConfidence({ avgLogprob: Number.NaN, noSpeechProb: 0 });
    expect(Number.isFinite(fallback)).toBe(true);
    expect(fallback).toBeGreaterThan(0);
  });
});
