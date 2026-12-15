import { describe, expect, it } from "vitest";

import {
  MIN_QUOTE_LENGTH,
  normalizeQuote,
  verifyQuoteInAnswer,
  verifyQuoteWithReason,
} from "@/lib/verification/quote";

const ANSWER =
  "I work on React project last year, and I build a dashboard for the team.";

describe("normalisasi teks untuk perbandingan", () => {
  it("menurunkan huruf dan merapatkan spasi", () => {
    expect(normalizeQuote("  Hello   World ")).toBe("hello world");
  });

  it("melepas tanda kutip", () => {
    expect(normalizeQuote('"Hello"')).toBe("hello");
    expect(normalizeQuote("\u201cHello\u201d")).toBe("hello");
  });
});

describe("verifikasi kutipan terhadap jawaban asli", () => {
  it("menerima kutipan yang ada persis di jawaban", () => {
    expect(verifyQuoteInAnswer("I work on React project", ANSWER)).toBe(true);
  });

  it("mengabaikan perbedaan huruf besar-kecil", () => {
    expect(verifyQuoteInAnswer("i work on react project", ANSWER)).toBe(true);
  });

  it("mengabaikan perbedaan spasi dan baris baru", () => {
    expect(verifyQuoteInAnswer("I   work on\nReact project", ANSWER)).toBe(
      true,
    );
  });

  it("menolak kutipan yang tidak ada di jawaban", () => {
    expect(verifyQuoteInAnswer("I worked on a React project", ANSWER)).toBe(
      false,
    );
  });

  it("menolak kutipan terlalu pendek", () => {
    expect(verifyQuoteInAnswer("a", ANSWER)).toBe(false);
    expect(MIN_QUOTE_LENGTH).toBe(3);
  });

  it("menolak kutipan bila jawaban kosong", () => {
    expect(verifyQuoteInAnswer("React project", "   ")).toBe(false);
  });

  it("mentoleransi tanda baca di akhir kutipan", () => {
    expect(verifyQuoteInAnswer("I build a dashboard for the team.", ANSWER)).toBe(
      true,
    );
  });
});

describe("alasan verifikasi", () => {
  it("menyatakan alasan untuk kutipan yang tidak ditemukan", () => {
    expect(verifyQuoteWithReason("tidak ada di sini", ANSWER)).toEqual({
      verified: false,
      reason: "not_found",
    });
  });

  it("menyatakan alasan untuk kutipan terlalu pendek", () => {
    expect(verifyQuoteWithReason("ab", ANSWER)).toEqual({
      verified: false,
      reason: "too_short",
    });
  });

  it("menyatakan alasan untuk jawaban kosong", () => {
    expect(verifyQuoteWithReason("React project", "")).toEqual({
      verified: false,
      reason: "empty_answer",
    });
  });

  it("menyatakan ok untuk kutipan valid", () => {
    expect(verifyQuoteWithReason("React project", ANSWER)).toEqual({
      verified: true,
      reason: "ok",
    });
  });
});
