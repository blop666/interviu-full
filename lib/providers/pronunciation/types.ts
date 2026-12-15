import type {
  PronunciationResult,
  PronunciationWord,
  SpeechTargetLang,
} from "@/types/speech";

export type PronunciationRequest = {
  /** Audio mentah - hanya di memori, tidak pernah disimpan. */
  audio: Uint8Array;
  mimeType: string;
  targetLang: SpeechTargetLang;
  /** Transkrip STT sebagai konteks (opsional). */
  referenceText?: string;
};

/**
 * Kontrak adapter penilaian pengucapan (BR-SPCH-003).
 *
 * Hanya `en-US` yang punya penilaian pengucapan. Untuk `de-DE` dan
 * `ja-JP` hasilnya `not_available` - **bukan** angka 0 dan bukan error.
 */
export interface PronunciationAssessmentProvider {
  readonly name: string;
  isConfigured(): boolean;
  /** `true` bila penyedia bisa menilai bahasa target ini. */
  supports(targetLang: SpeechTargetLang): boolean;
  assess(request: PronunciationRequest): Promise<PronunciationResult>;
}

/** Ambang skor ketepatan untuk menandai kata perlu latihan. */
export const WORD_NEEDS_PRACTICE_THRESHOLD = 80;

/** Ubah skor ketepatan Azure (0..100) menjadi status kata. */
export function wordStatusFromAccuracy(
  accuracyScore: number,
): PronunciationWord["status"] {
  return accuracyScore >= WORD_NEEDS_PRACTICE_THRESHOLD
    ? "good"
    : "needs_practice";
}

/** Hasil "tidak tersedia" yang jujur - bukan angka 0. */
export function notAvailablePronunciation(): PronunciationResult {
  return {
    available: false,
    prosodyStatus: "not_available",
    words: [],
  };
}
