import { describe, expect, it } from "vitest";

import {
  hasUnexpectedForeignScript,
  sanitizeIndonesianArray,
  sanitizeIndonesianText,
} from "@/lib/llm/sanitize";

describe("lib/llm/sanitize", () => {
  it("mendeteksi skrip asing yang tidak diharapkan", () => {
    expect(hasUnexpectedForeignScript("Teks normal Bahasa Indonesia.")).toBe(false);
    expect(
      hasUnexpectedForeignScript(
        'kata "twelfth-grade" sebagai\u4fee\u9970 dari "student"\u901a\u5e38\u9700\u8981 tanda hubung.',
      ),
    ).toBe(true);
    expect(
      hasUnexpectedForeignScript("ekspresi dapat \u0437\u0432\u0443\u043a\u043e lebih ritualistik"),
    ).toBe(true);
    expect(hasUnexpectedForeignScript("proses \uc758\uc0acudah dan solusinya")).toBe(true);
  });

  it("membersihkan aksara Han/CJK dari teks Bahasa Indonesia", () => {
    const raw =
      'Dalam bahasa Inggris AS, kata "twelfth-grade" sebagai\u4fee\u9970 dari "student"\u901a\u5e38\u9700\u8981 tanda hubung.';
    const cleaned = sanitizeIndonesianText(raw);
    expect(cleaned).not.toMatch(/[\u4e00-\u9fff]/);
    expect(cleaned).toContain('kata "twelfth-grade" sebagai dari "student" tanda hubung.');
  });

  it("membersihkan kata Cyrillic/Rusia dari teks Bahasa Indonesia", () => {
    const raw = "ekspresi \u201cthank you in the name of\u201d dapat \u0437\u0432\u0443\u043a\u043e lebih ritualistik";
    const cleaned = sanitizeIndonesianText(raw);
    expect(cleaned).not.toMatch(/[\u0400-\u04ff]/);
    expect(cleaned).toBe("ekspresi \u201cthank you in the name of\u201d dapat lebih ritualistik");
  });

  it("membersihkan Hangul Korea dari teks Bahasa Indonesia", () => {
    const raw = "proses \uc758\uc0acudah dan solusinya";
    const cleaned = sanitizeIndonesianText(raw);
    expect(cleaned).not.toMatch(/[\uac00-\ud7af]/);
    expect(cleaned).toBe("proses udah dan solusinya");
  });

  it("mengizinkan karakter Jepang jika allowJapanese: true", () => {
    const jaExplanation = "Partikel \u306f (wa) lebih tepat daripada \u304c (ga) dalam konteks ini.";
    expect(hasUnexpectedForeignScript(jaExplanation, { allowJapanese: true })).toBe(false);
    expect(sanitizeIndonesianText(jaExplanation, { allowJapanese: true })).toBe(jaExplanation);

    // Tetapi tetap membersihkan Cyrillic atau Hangul bahkan jika allowJapanese: true
    const mixed = "Partikel \u306f lebih baik daripada \uc758\uc0ac.";
    expect(hasUnexpectedForeignScript(mixed, { allowJapanese: true })).toBe(true);
    const cleanedMixed = sanitizeIndonesianText(mixed, { allowJapanese: true });
    expect(cleanedMixed).toBe("Partikel \u306f lebih baik daripada.");
  });

  it("membersihkan array string Bahasa Indonesia", () => {
    const input = [
      "Prioritas 1: perbaiki \u4fee\u9970 tata bahasa.",
      "Prioritas 2: latihan \u0437\u0432\u0443\u043a\u043e berbicara.",
      "Prioritas 3: jawaban sudah bagus.",
    ];
    const output = sanitizeIndonesianArray(input);
    expect(output).toHaveLength(3);
    expect(output[0]).toBe("Prioritas 1: perbaiki tata bahasa.");
    expect(output[1]).toBe("Prioritas 2: latihan berbicara.");
    expect(output[2]).toBe("Prioritas 3: jawaban sudah bagus.");
  });

  it("tidak merusak tanda baca dan spasi saat ada karakter yang dihapus", () => {
    const raw = "Pertanyaan ini tanpa\u540d\u5217 meminta peserta.";
    expect(sanitizeIndonesianText(raw)).toBe("Pertanyaan ini tanpa meminta peserta.");
  });
});
