import { afterEach, describe, expect, it, vi } from "vitest";

import {
  containsJapaneseScript,
  describeLanguage,
  deriveConfidence,
  isLanguageMismatch,
  looksLikeSttPromptLeak,
  looksLikeJapaneseRomaji,
  needsJapaneseScriptRepair,
  romajiToHiragana,
  normalizeLanguageCode,
  STT_LANGUAGE_CODES,
} from "@/lib/providers/stt/types";
import { groqSttProvider } from "@/lib/providers/stt/groq";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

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

describe("deteksi bahasa transkripsi", () => {
  it("menormalkan kode, locale, dan nama bahasa dari penyedia", () => {
    expect(normalizeLanguageCode("English")).toBe("en");
    expect(normalizeLanguageCode("German")).toBe("de");
    expect(normalizeLanguageCode("ja-JP")).toBe("ja");
    expect(normalizeLanguageCode("unknown-language")).toBeUndefined();
  });

  it("mendeteksi mismatch tanpa menganggap bahasa latihan sebagai bahasa audio", () => {
    expect(isLanguageMismatch("English", "de-DE")).toBe(true);
    expect(isLanguageMismatch("German", "de-DE")).toBe(false);
    expect(isLanguageMismatch("Japanese", "ja-JP")).toBe(false);
    expect(isLanguageMismatch("Indonesian", "ja-JP", "DevOps が好きです。" )).toBe(false);
    expect(isLanguageMismatch("Indonesian", "ja-JP", "DevOps ga suki desu." )).toBe(true);
    expect(isLanguageMismatch(undefined, "de-DE")).toBe(false);
    expect(
      looksLikeSttPromptLeak(
        "Job interview answer about work experience, projects, and projects, and projects.",
      ),
    ).toBe(true);
    expect(
      looksLikeSttPromptLeak(
        "Job interview answer about work experience, projects, skills, education, and technical background.",
      ),
    ).toBe(true);
    expect(looksLikeSttPromptLeak("こんにちは、DevOpsが好きです。")).toBe(false);
    // Jawaban Inggris yang sah tidak boleh dianggap bocor prompt.
    expect(
      looksLikeSttPromptLeak(
        "My work experience includes two projects, and those projects taught me a lot.",
      ),
    ).toBe(false);
  });

  it("memberi label bahasa yang ramah untuk banner room", () => {
    expect(describeLanguage("English")).toBe("Inggris");
    expect(describeLanguage("de")).toBe("Jerman");
    expect(describeLanguage("xx")).toBe("XX");
  });

  it("mengenali kana/kanji, tetapi tidak menganggap romaji sebagai aksara Jepang", () => {
    expect(containsJapaneseScript("私は開発者です")).toBe(true);
    expect(containsJapaneseScript("Watashi wa kaihatsu-sha desu")).toBe(false);
    expect(containsJapaneseScript("React と TypeScript")).toBe(true);
    expect(looksLikeJapaneseRomaji("Hai, watashi no namae wa Advino desu")).toBe(true);
    expect(looksLikeJapaneseRomaji("gua Advino dari SMK")).toBe(false);
  });

  it("meminta repair untuk romaji atau label bahasa yang meleset", () => {
    expect(needsJapaneseScriptRepair("私は開発者です", "Japanese")).toBe(false);
    expect(needsJapaneseScriptRepair("Watashi wa kaihatsu-sha desu", "English")).toBe(true);
    expect(needsJapaneseScriptRepair("Watashi wa kaihatsu-sha desu", "Japanese")).toBe(true);
    expect(needsJapaneseScriptRepair("What's up", "English", 14)).toBe(false);
    expect(needsJapaneseScriptRepair("I love the devops", "English", 12)).toBe(true);
    expect(needsJapaneseScriptRepair("I love the devops", "English", 3)).toBe(false);
    expect(needsJapaneseScriptRepair("Hello, I am a developer", "English")).toBe(false);
    expect(needsJapaneseScriptRepair("gua Advino dari SMK", "English")).toBe(false);
    expect(needsJapaneseScriptRepair("What's up", "English", 3)).toBe(false);
    expect(needsJapaneseScriptRepair("Ich bin Entwickler", "German")).toBe(false);
    expect(needsJapaneseScriptRepair("私は開発者です", "English")).toBe(false);
    expect(needsJapaneseScriptRepair("", "English")).toBe(false);
  });

  it("menormalisasi romaji Jepang yang dikenali menjadi hiragana untuk tampilan", () => {
    expect(romajiToHiragana("Watashi wa gakusei desu." )).toBe("わたし わ がくせい です.");
    expect(romajiToHiragana("What's up")).toBe("What's up");
    expect(romajiToHiragana("Ich bin Entwickler")).toBe("Ich bin Entwickler");
  });
});

describe("transkripsi adapter Groq", () => {
  it("memulihkan jawaban Jepang panjang yang auto-detect runtuhkan ke frasa Inggris", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-groq-key");
    const requests: FormData[] = [];
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      requests.push(init?.body as FormData);
      const repair = requests.length === 3;
      return new Response(
        JSON.stringify(
          repair
            ? {
                text: "私はサーバーについて学んだり、設定を行ったりすることが好きなので、DevOpsが好きです。",
                language: "Japanese",
                duration: 2,
                segments: [{ avg_logprob: -0.1, no_speech_prob: 0 }],
              }
            : {
                text: "I love the devops.",
                language: "English",
                duration: 12,
                segments: [{ avg_logprob: -0.2, no_speech_prob: 0 }],
              },
        ),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await groqSttProvider.transcribe({
      audio: new Uint8Array([1, 2, 3]),
      mimeType: "audio/webm",
      targetLang: "ja-JP",
    });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(requests[0].get("language")).toBeNull();
    expect(requests[1].get("language")).toBeNull();
    expect(requests[2].get("language")).toBe("ja");
    expect(result.transcript).toContain("私はサーバーについて");
    expect(result.detectedLanguage).toBe("Japanese");
  });

  it("tidak meminta repair untuk teks Inggris biasa", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-groq-key");
    const requests: FormData[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
        requests.push(init?.body as FormData);
        return new Response(
          JSON.stringify({
            text: "Hello, I am a developer.",
            language: "English",
            duration: 2,
            segments: [{ avg_logprob: -0.1, no_speech_prob: 0 }],
          }),
          { status: 200 },
        );
      }),
    );

    const result = await groqSttProvider.transcribe({
      audio: new Uint8Array([1, 2, 3]),
      mimeType: "audio/webm",
      targetLang: "ja-JP",
    });

    expect(requests).toHaveLength(1);
    expect(result.transcript).toBe("Hello, I am a developer.");
    expect(result.detectedLanguage).toBe("English");
  });

  it("mempertahankan transkrip Indonesia tanpa meminta repair Jepang", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-groq-key");
    const requests: FormData[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
        requests.push(init?.body as FormData);
        return new Response(
          JSON.stringify({
            text: "gua Advino dari SMK",
            language: "Indonesian",
            duration: 2,
            segments: [{ avg_logprob: -0.1, no_speech_prob: 0 }],
          }),
          { status: 200 },
        );
      }),
    );

    const result = await groqSttProvider.transcribe({
      audio: new Uint8Array([1, 2, 3]),
      mimeType: "audio/webm",
      targetLang: "ja-JP",
    });

    expect(requests).toHaveLength(1);
    expect(result.transcript).toBe("gua Advino dari SMK");
    expect(result.detectedLanguage).toBe("Indonesian");
  });
});
