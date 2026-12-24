/**
 * Sanitasi teks Bahasa Indonesia dari keluaran LLM.
 *
 * Mencegah kebocoran token aksara asing (Hanzi/CJK, Hangul Korea,
 * Sirilik/Rusia, dsb.) ke dalam teks Bahasa Indonesia seperti
 * explanationId, feedback, decisionNote, summaryId, topPriorities,
 * rationale, dan catatan evaluasi.
 */

export type SanitizeOptions = {
  /**
   * Izinkan karakter Jepang (Kanji & Kana) jika target bahasa sesi
   * adalah `ja-JP`, di mana penjelasan evaluasi bahasa mungkin
   * mengutip kosakata atau partikel bahasa Jepang.
   * Default: false (semua aksara non-Latin dibersihkan).
   */
  allowJapanese?: boolean;
};

const UNWANTED_ALL =
  /[\p{sc=Han}\p{sc=Hangul}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Cyrillic}\p{sc=Arabic}\p{sc=Devanagari}\p{sc=Thai}\p{sc=Hebrew}]/gu;

const UNWANTED_EXCEPT_JAPANESE =
  /[\p{sc=Hangul}\p{sc=Cyrillic}\p{sc=Arabic}\p{sc=Devanagari}\p{sc=Thai}\p{sc=Hebrew}]/gu;

/**
 * Cek apakah string memuat aksara asing yang tidak diharapkan pada teks Bahasa Indonesia.
 */
export function hasUnexpectedForeignScript(
  text: string,
  options: SanitizeOptions = {},
): boolean {
  if (!text || typeof text !== "string") return false;
  const regex = options.allowJapanese
    ? /[\p{sc=Hangul}\p{sc=Cyrillic}\p{sc=Arabic}\p{sc=Devanagari}\p{sc=Thai}\p{sc=Hebrew}]/u
    : /[\p{sc=Han}\p{sc=Hangul}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Cyrillic}\p{sc=Arabic}\p{sc=Devanagari}\p{sc=Thai}\p{sc=Hebrew}]/u;
  return regex.test(text);
}

/**
 * Bersihkan karakter aksara asing dari teks Bahasa Indonesia.
 * Menghapus token CJK, Hangul, Sirilik, dll., lalu merapikan spasi dan tanda baca.
 */
export function sanitizeIndonesianText(
  text: string,
  options: SanitizeOptions = {},
): string {
  if (!text || typeof text !== "string") return "";

  const pattern = options.allowJapanese ? UNWANTED_EXCEPT_JAPANESE : UNWANTED_ALL;

  const stripped = text
    .replace(pattern, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim();

  // Bila hasil sanitasi habis sama sekali padahal teks asli ada,
  // pertahankan teks asli daripada mengembalikan string kosong.
  if (stripped.length === 0 && text.trim().length > 0) {
    return text.trim();
  }

  return stripped;
}

/**
 * Sanitasi array string Bahasa Indonesia (misal topPriorities, bulletPoints).
 */
export function sanitizeIndonesianArray(
  items: string[],
  options: SanitizeOptions = {},
): string[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => sanitizeIndonesianText(item, options))
    .filter((item) => item.length > 0);
}
