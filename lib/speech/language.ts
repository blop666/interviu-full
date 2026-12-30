import type { SpeechTargetLang } from "@/types/speech";

/**
 * Utilitas bahasa untuk jalur suara.
 *
 * Modul ini **murni** (tanpa I/O) supaya boleh dipakai di server maupun
 * di komponen client. Prinsipnya: transkrip harus jujur mengikuti bahasa
 * yang benar-benar diucapkan pengguna, bukan dipaksa ke bahasa latihan
 * (EXEC-025).
 */

/**
 * Petakan `targetLang` InterviU ke kode ISO-639-1 yang dipakai penyedia.
 */
export const STT_LANGUAGE_CODES: Record<SpeechTargetLang, string> = {
  "en-US": "en",
  "de-DE": "de",
  "ja-JP": "ja",
};

/**
 * Nama bahasa latihan dalam Bahasa Indonesia (untuk pesan FE).
 */
export const TARGET_LANG_LABELS: Record<SpeechTargetLang, string> = {
  "en-US": "Inggris",
  "de-DE": "Jerman",
  "ja-JP": "Jepang",
};

/**
 * Nama bahasa (Bahasa Indonesia) untuk pesan mismatch di FE.
 */
export const SPEECH_LANGUAGE_LABELS: Record<string, string> = {
  en: "Inggris",
  de: "Jerman",
  ja: "Jepang",
  id: "Indonesia",
  ms: "Melayu",
  fr: "Prancis",
  es: "Spanyol",
  zh: "Mandarin",
  ko: "Korea",
};

/**
 * Peta nama bahasa yang dikembalikan penyedia ke kode ISO-639-1.
 *
 * Groq (Whisper) mengirim **nama** bahasa ("German", "English"), bukan
 * kode ("de", "en"), jadi keduanya harus dinormalkan ke bentuk yang sama.
 */
const LANGUAGE_NAME_TO_CODE: Record<string, string> = {
  english: "en",
  german: "de",
  deutsch: "de",
  japanese: "ja",
  indonesian: "id",
  malay: "ms",
  french: "fr",
  spanish: "es",
  chinese: "zh",
  korean: "ko",
};

/**
 * Normalkan bahasa dari penyedia menjadi kode ISO-639-1 dua huruf.
 *
 * Menerima `"en"`, `"en-US"`, `"English"`, `"german"`, dan sejenisnya.
 * Mengembalikan `undefined` kalau tidak dikenali.
 */
export function normalizeLanguageCode(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const raw = value.trim().toLowerCase();
  if (!raw) return undefined;

  if (/^[a-z]{2,3}(-[a-z0-9]+)*$/.test(raw)) {
    return raw.slice(0, 2);
  }

  return LANGUAGE_NAME_TO_CODE[raw];
}

/**
 * True bila bahasa yang terdengar berbeda dari bahasa latihan.
 *
 * Ini **bukan** error: pengguna boleh menjawab dalam bahasa lain. Yang
 * penting transkripnya jujur mengikuti apa yang diucapkan, lalu FE
 * memberi tahu supaya pengguna tahu jawaban itu dinilai apa adanya.
 */
export function isLanguageMismatch(
  detectedLanguage: unknown,
  targetLang: SpeechTargetLang,
): boolean {
  const detected = normalizeLanguageCode(detectedLanguage);
  if (!detected) return false;
  return detected !== STT_LANGUAGE_CODES[targetLang];
}

/** Nama bahasa dalam Bahasa Indonesia; fallback ke kode aslinya. */
export function describeLanguage(detectedLanguage: unknown): string {
  const code = normalizeLanguageCode(detectedLanguage);
  if (!code) return "bahasa lain";
  return SPEECH_LANGUAGE_LABELS[code] ?? code.toUpperCase();
}

/**
 * True bila teks mengandung aksara Jepang (hiragana, katakana, atau kanji).
 *
 * Whisper kadang menulis ucapan Jepang dalam romaji dan kemudian melabelinya
 * sebagai English. Pemeriksaan ini dipakai sebagai sinyal format tulisan saja;
 * ia tidak menggantikan deteksi bahasa dari audio.
 */
export function containsJapaneseScript(value: unknown): boolean {
  return typeof value === "string" && /[\u3040-\u30ff\u3400-\u9fff]/u.test(value);
}

/**
 * Heuristik kecil untuk membedakan romaji Jepang dari teks Latin biasa.
 * Dipakai hanya sebagai pemicu retry format tulisan, bukan sebagai pengganti
 * language detection provider.
 */
export function looksLikeJapaneseRomaji(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const text = value.toLowerCase();
  const markers = [
    "watashi",
    "namae",
    "hajimemashite",
    "yoroshiku",
    "gozaimasu",
    "arigatou",
    "desu",
    "masu",
    "gakusei",
    "shigoto",
    "keiken",
  ];
  return markers.some((marker) => new RegExp(`\\b${marker}\\b`, "u").test(text));
}

/**
 * Tentukan apakah hasil auto-detect Jepang perlu diminta ulang dengan petunjuk
 * aksara Jepang. Hasil audio pertama tetap menjadi sumber kebenaran untuk
 * jawaban bahasa lain; fungsi ini hanya menangkap keluaran romaji/salah label.
 */
export function needsJapaneseScriptRepair(
  transcript: unknown,
  detectedLanguage: unknown,
): boolean {
  if (typeof transcript !== "string" || transcript.trim().length === 0) {
    return false;
  }

  if (containsJapaneseScript(transcript)) return false;

  // Jangan mengubah jawaban Indonesia, Jerman, Mandarin, Korea, atau bahasa
  // lain hanya karena sesi ini berbahasa Jepang. Kasus English/unknown hanya
  // dicoba bila teksnya punya penanda romaji Jepang yang kuat.
  const detected = normalizeLanguageCode(detectedLanguage);
  if (detected === "ja") return true;
  if (detected !== "en" && detected !== undefined) return false;
  return looksLikeJapaneseRomaji(transcript);
}
