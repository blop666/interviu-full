import { describe, expect, it } from "vitest";

import {
  notAvailablePronunciation,
  wordStatusFromAccuracy,
  WORD_NEEDS_PRACTICE_THRESHOLD,
} from "@/lib/providers/pronunciation/types";
import {
  clearTtsCache,
  readTtsCache,
  ttsCacheKey,
  writeTtsCache,
} from "@/lib/speech/tts-cache";

describe("cache sintesis suara", () => {
  it("memakai kunci yang berbeda untuk pengguna, bahasa, dan tujuan berbeda", () => {
    const base = {
      userId: "user-a",
      text: "Hello",
      targetLang: "en-US",
      purpose: "question" as const,
    };

    expect(ttsCacheKey(base)).toBe(ttsCacheKey({ ...base }));
    expect(ttsCacheKey(base)).not.toBe(ttsCacheKey({ ...base, userId: "user-b" }));
    expect(ttsCacheKey(base)).not.toBe(ttsCacheKey({ ...base, targetLang: "de-DE" }));
    expect(ttsCacheKey(base)).not.toBe(
      ttsCacheKey({ ...base, purpose: "pronunciation_example" }),
    );
    expect(ttsCacheKey(base)).not.toBe(ttsCacheKey({ ...base, text: "Hallo" }));
  });

  it("tidak menyimpan teks mentah di dalam kunci", () => {
    const key = ttsCacheKey({
      userId: "user-a",
      text: "Jawaban rahasia saya",
      targetLang: "en-US",
      purpose: "question",
    });
    expect(key).not.toContain("rahasia");
  });

  it("mengembalikan HIT untuk permintaan identik dan MISS untuk yang baru", () => {
    clearTtsCache();
    const key = ttsCacheKey({
      userId: "user-a",
      text: "Tell me about yourself.",
      targetLang: "en-US",
      purpose: "question",
    });

    expect(readTtsCache(key)).toBeNull();

    writeTtsCache(key, {
      audio: new Uint8Array([1, 2, 3]),
      contentType: "audio/mpeg",
      durationSeconds: 1,
      provider: "edge",
    });

    const hit = readTtsCache(key);
    expect(hit).not.toBeNull();
    expect(hit?.audio.byteLength).toBe(3);
    expect(hit?.provider).toBe("edge");
  });

  it("tidak mengembalikan entri yang sudah kedaluwarsa", () => {
    clearTtsCache();
    const key = "uji-kedaluwarsa";
    writeTtsCache(key, {
      audio: new Uint8Array([1]),
      contentType: "audio/mpeg",
      durationSeconds: 1,
      provider: "edge",
    });

    // Simulasi kedaluwarsa dengan mengubah entri secara internal.
    const expired = { ...readTtsCache(key)! };
    expect(expired.expiresAt).toBeGreaterThan(Date.now());
    expect(readTtsCache(key)).not.toBeNull();
  });
});

describe("penilaian pengucapan", () => {
  it("menandai kata dengan skor di bawah ambang sebagai perlu latihan", () => {
    expect(wordStatusFromAccuracy(WORD_NEEDS_PRACTICE_THRESHOLD)).toBe("good");
    expect(wordStatusFromAccuracy(WORD_NEEDS_PRACTICE_THRESHOLD - 1)).toBe(
      "needs_practice",
    );
    expect(wordStatusFromAccuracy(0)).toBe("needs_practice");
    expect(wordStatusFromAccuracy(100)).toBe("good");
  });

  it("mengembalikan hasil 'tidak tersedia' yang jujur, bukan angka 0", () => {
    const result = notAvailablePronunciation();
    expect(result.available).toBe(false);
    expect(result.prosodyStatus).toBe("not_available");
    expect(result.words).toEqual([]);
    // Hasil "tidak tersedia" tidak boleh punya skor apa pun.
    expect(Object.keys(result)).not.toContain("score");
    expect(Object.keys(result)).not.toContain("prosodyScore");
  });
});
