/**
 * Verifikasi kutipan koreksi terhadap teks jawaban asli (BR-EVAL-004, CP-01).
 *
 * Koreksi Evaluator Bahasa hanya boleh ditampilkan ke pengguna bila
 * kutipannya benar-benar ada di jawaban yang diketik pengguna. Kalau tidak
 * ditemukan, koreksi ditandai `dropped` dan TIDAK PERNAH dikirim ke user.
 */

/** Kutipan terlalu pendek tidak bisa dibedakan dari kata umum. */
export const MIN_QUOTE_LENGTH = 3;

/**
 * Normalisasi teks untuk perbandingan: huruf kecil, tanda kutip dilepas,
 * dan seluruh spasi (termasuk baris baru) dirapatkan menjadi satu spasi.
 */
export function normalizeQuote(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019\u201c\u201d"'`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Cek apakah kutipan benar-benar ada di dalam teks jawaban asli.
 *
 * Perbandingan dilakukan pada teks yang sudah dinormalisasi (case dan
 * whitespace). Tanda baca di akhir kutipan diperlakukan longgar karena model
 * sering menutup kutipan dengan titik yang tidak ada di teks asli.
 */
export function verifyQuoteInAnswer(
  quote: string,
  answerText: string,
): boolean {
  const normalizedQuote = normalizeQuote(quote ?? "");
  const normalizedAnswer = normalizeQuote(answerText ?? "");

  if (normalizedQuote.length < MIN_QUOTE_LENGTH) return false;
  if (normalizedAnswer.length === 0) return false;

  if (normalizedAnswer.includes(normalizedQuote)) return true;

  const withoutTrailingPunctuation = normalizedQuote.replace(/[.,;:!?]+$/, "");
  if (withoutTrailingPunctuation.length < MIN_QUOTE_LENGTH) return false;

  return normalizedAnswer.includes(withoutTrailingPunctuation);
}

export type QuoteVerification = {
  verified: boolean;
  reason: "ok" | "not_found" | "too_short" | "empty_answer";
};

/**
 * Versi `verifyQuoteInAnswer` yang menjelaskan alasan. Dipakai untuk metrics
 * audit koreksi (cakupan verifikasi kutipan).
 */
export function verifyQuoteWithReason(
  quote: string,
  answerText: string,
): QuoteVerification {
  const normalizedQuote = normalizeQuote(quote ?? "");
  const normalizedAnswer = normalizeQuote(answerText ?? "");

  if (normalizedAnswer.length === 0) {
    return { verified: false, reason: "empty_answer" };
  }

  if (normalizedQuote.length < MIN_QUOTE_LENGTH) {
    return { verified: false, reason: "too_short" };
  }

  if (verifyQuoteInAnswer(quote, answerText)) {
    return { verified: true, reason: "ok" };
  }

  return { verified: false, reason: "not_found" };
}
