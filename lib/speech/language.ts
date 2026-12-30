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
  transcript?: unknown,
): boolean {
  // Whisper's language label can disagree with a clearly Japanese-script
  // transcript. In Japanese practice, kana/kanji in the recognized text is a
  // stronger signal than a mistaken "Indonesian" metadata label.
  if (targetLang === "ja-JP" && containsJapaneseScript(transcript)) return false;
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
 * Deteksi keluaran Whisper yang mengulang prompt panduan, bukan ucapan user.
 * Ini harus dibuang sebelum masuk ke jawaban/evaluasi.
 *
 * Syaratnya sengaja dibuat spesifik: jawaban bahasa Inggris yang sah bisa saja
 * menyebut "work experience" atau "projects", jadi dua kata itu saja tidak
 * cukup. Yang dihitung adalah kepadatan frasa khas panduan STT.
 */
export function looksLikeSttPromptLeak(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const text = value.toLowerCase().replace(/[^a-z0-9]+/gu, " ").trim();
  if (text.length === 0) return false;

  // Bocor prompt yang paling jelas: kalimat pembuka "job interview answer".
  if (/\bjob interview answer\b/u.test(text)) return true;

  // Kalau hampir seluruh frasa panduan ikut terbaca, ini pasti teks prompt,
  // bukan jawaban pengguna.
  const guidePhrases = [
    "work experience",
    "projects",
    "skills",
    "education",
    "technical background",
  ];
  const hits = guidePhrases.filter((phrase) => text.includes(phrase)).length;
  return hits >= 4;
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

const ROMAJI_TO_HIRAGANA: Record<string, string> = {
  kya: "きゃ", kyu: "きゅ", kyo: "きょ", sha: "しゃ", shu: "しゅ", sho: "しょ",
  cha: "ちゃ", chu: "ちゅ", cho: "ちょ", nya: "にゃ", nyu: "にゅ", nyo: "にょ",
  hya: "ひゃ", hyu: "ひゅ", hyo: "ひょ", mya: "みゃ", myu: "みゅ", myo: "みょ",
  rya: "りゃ", ryu: "りゅ", ryo: "りょ", gya: "ぎゃ", gyu: "ぎゅ", gyo: "ぎょ",
  ja: "じゃ", ju: "じゅ", jo: "じょ", bya: "びゃ", byu: "びゅ", byo: "びょ",
  pya: "ぴゃ", pyu: "ぴゅ", pyo: "ぴょ", shi: "し", chi: "ち", tsu: "つ", fu: "ふ",
  ji: "じ", ka: "か", ki: "き", ku: "く", ke: "け", ko: "こ",
  sa: "さ", si: "し", su: "す", se: "せ", so: "そ", ta: "た", ti: "ち", tu: "つ", te: "て", to: "と",
  na: "な", ni: "に", nu: "ぬ", ne: "ね", no: "の", ha: "は", hi: "ひ", hu: "ふ", he: "へ", ho: "ほ",
  ma: "ま", mi: "み", mu: "む", me: "め", mo: "も", ya: "や", yu: "ゆ", yo: "よ",
  ra: "ら", ri: "り", ru: "る", re: "れ", ro: "ろ", wa: "わ", wi: "うぃ", we: "うぇ", wo: "を",
  ga: "が", gi: "ぎ", gu: "ぐ", ge: "げ", go: "ご", za: "ざ", zi: "じ", zu: "ず", ze: "ぜ", zo: "ぞ",
  da: "だ", di: "ぢ", du: "づ", de: "で", do: "ど", ba: "ば", bi: "び", bu: "ぶ", be: "べ", bo: "ぼ",
  pa: "ぱ", pi: "ぴ", pu: "ぷ", pe: "ぺ", po: "ぽ", a: "あ", i: "い", u: "う", e: "え", o: "お",
};

/** Romaji Jepang sederhana -> hiragana; non-romaji/teks campuran dibiarkan utuh. */
export function romajiToHiragana(value: string): string {
  if (!looksLikeJapaneseRomaji(value)) return value;
  return value.replace(/[A-Za-z]+/gu, (word) => {
    const input = word.toLowerCase();
    let result = "";
    for (let i = 0; i < input.length;) {
      if (input[i] === "n" && (i === input.length - 1 || !/[aeiouy]/u.test(input[i + 1]))) {
        result += "ん";
        i += input[i + 1] === "'" ? 2 : 1;
        continue;
      }
      if (i + 1 < input.length && input[i] === input[i + 1] && !/[aeioun]/u.test(input[i])) {
        result += "っ";
        i += 1;
        continue;
      }
      const syllable = [input.slice(i, i + 3), input.slice(i, i + 2), input.slice(i, i + 1)]
        .find((candidate) => ROMAJI_TO_HIRAGANA[candidate]);
      if (!syllable) return word;
      result += ROMAJI_TO_HIRAGANA[syllable];
      i += syllable.length;
    }
    return result;
  });
}

/**
 * Tentukan apakah hasil auto-detect Jepang perlu diminta ulang dengan petunjuk
 * aksara Jepang. Hasil audio pertama tetap menjadi sumber kebenaran untuk
 * jawaban bahasa lain; fungsi ini hanya menangkap keluaran romaji/salah label.
 */
export function needsJapaneseScriptRepair(
  transcript: unknown,
  detectedLanguage: unknown,
  durationSeconds?: unknown,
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

  if (looksLikeJapaneseRomaji(transcript)) return true;

  // Auto-detect can collapse a full Japanese answer into a short English
  // phrase (for example, a multi-second answer becoming "I love DevOps").
  // Require a meaningfully long recording and at least three recognized words
  // so brief English utterances such as "What's up" stay untouched.
  const words = transcript.trim().split(/\s+/u);
  return (
    typeof durationSeconds === "number" &&
    Number.isFinite(durationSeconds) &&
    durationSeconds >= 6 &&
    words.length >= 3 &&
    transcript.trim().length <= 32
  );
}
