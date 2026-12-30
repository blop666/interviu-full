import type { TargetLang } from "@/types/plan";

/** Bahasa target yang didukung InterviU (sama dengan sesi latihan). */
export const SPEECH_TARGET_LANGS = ["en-US", "de-DE", "ja-JP"] as const;

export type SpeechTargetLang = TargetLang;

/**
 * Status sebuah metrik yang **tidak** tersedia untuk bahasa tertentu.
 *
 * PENTING: `not_available` BUKAN angka 0 dan BUKAN error. Bahasa `de-DE`
 * dan `ja-JP` tidak punya penilaian pengucapan, jadi laporan menampilkan
 * "tidak tersedia" - bukan "skor 0" (BR-SPCH-001).
 */
export type ProsodyStatus = "available" | "not_available";

export type PronunciationWordStatus = "good" | "needs_practice";

export type PronunciationWord = {
  word: string;
  /** Skor ketepatan 0-100. */
  accuracyScore: number;
  status: PronunciationWordStatus;
};

export type PronunciationResult = {
  /** `true` hanya bila ada penilaian per kata yang benar-benar dihitung. */
  available: boolean;
  prosodyStatus: ProsodyStatus;
  words: PronunciationWord[];
};

export type TranscribeResponseDTO = {
  transcript: string;
  language: SpeechTargetLang;
  /**
   * Bahasa yang **terdeteksi dari audio** (ISO-639-1, mis. `"en"`).
   *
   * Boleh berbeda dari `language` (bahasa latihan) ketika pengguna
   * menjawab dalam bahasa lain - transkrip tetap mengikuti apa yang
   * diucapkan, tidak diterjemahkan (EXEC-025).
   */
  detectedLanguage?: string;
  /**
   * `true` bila jawaban terdengar dalam bahasa selain bahasa latihan.
   *
   * Bukan error: FE memakainya untuk memberi tahu pengguna, bukan untuk
   * menolak jawaban.
   */
  languageMismatch?: boolean;
  /**
   * Keyakinan transkripsi 0..1.
   *
   * Diturunkan dari metrik penyedia (rata-rata log-probabilitas + peluang
   * tanpa suara). Angka ini **tidak** dipakai untuk menghakimi pengucapan
   * pengguna; nilai rendah hanya berarti "transkrip perlu diperiksa user"
   * (BR-SPCH-001).
   */
  confidence: number;
  pronunciation: PronunciationResult;
};

export type TtsPurpose = "question" | "pronunciation_example";

export type TtsRequest = {
  text: string;
  targetLang: SpeechTargetLang;
  purpose: TtsPurpose;
};

export type TtsResponseDTO = {
  /** Panjang audio hasil sintesis dalam detik (estimasi). */
  durationSeconds: number;
  /** Penyedia yang benar-benar dipakai ("azure" | "edge"). */
  provider: string;
};
