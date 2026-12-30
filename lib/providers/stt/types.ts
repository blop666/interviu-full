import type { SpeechTargetLang } from "@/types/speech";

export type SttRequest = {
  /** Audio mentah (WebM/Opus, Ogg, WAV, atau MP4) - hanya di memori. */
  audio: Uint8Array;
  /** MIME type audio yang dikirim client. */
  mimeType: string;
  targetLang: SpeechTargetLang;
};

export type SttResult = {
  /** Teks hasil transkripsi (bisa kosong bila tidak ada suara). */
  transcript: string;
  /** Bahasa yang dikenali penyedia. */
  detectedLanguage: string;
  /** Keyakinan 0..1 yang diturunkan dari metrik penyedia. */
  confidence: number;
  /** Durasi audio menurut penyedia (detik). */
  durationSeconds: number;
  /** Nama penyedia yang benar-benar dipakai. */
  provider: string;
};

/**
 * Kontrak adapter STT (BR-SPCH-003).
 *
 * Audio **tidak pernah** boleh disimpan oleh adapter: ia hanya boleh
 * dibaca dari memori dan diteruskan ke penyedia.
 */
export interface SpeechToTextProvider {
  readonly name: string;
  isConfigured(): boolean;
  transcribe(request: SttRequest): Promise<SttResult>;
}

/** Galat dari adapter STT. Rantai fallback menangkapnya dan mencoba berikutnya. */
export class SttProviderError extends Error {
  readonly provider: string;

  constructor(provider: string, reason: string) {
    super(`[stt:${provider}] ${reason}`);
    this.name = "SttProviderError";
    this.provider = provider;
  }
}

/**
 * Utilitas bahasa berada di `@/lib/speech/language` supaya bisa dipakai
 * juga di komponen client. Di-re-export di sini supaya pemakaian
 * internal adapter tetap ringkas.
 */
export {
  describeLanguage,
  containsJapaneseScript,
  isLanguageMismatch,
  looksLikeJapaneseRomaji,
  looksLikeSttPromptLeak,
  romajiToHiragana,
  needsJapaneseScriptRepair,
  normalizeLanguageCode,
  SPEECH_LANGUAGE_LABELS,
  STT_LANGUAGE_CODES,
  TARGET_LANG_LABELS,
} from "@/lib/speech/language";
/**
 * Turunkan keyakinan transkripsi dari metrik penyedia.
 *
 * Groq/Whisper tidak mengirim "confidence" langsung, tetapi mengirim
 * `avg_logprob` (rata-rata log-probabilitas token) dan `no_speech_prob`
 * (peluang audio tanpa ucapan). Kombinasi dua-duanya dipakai sebagai
 * keyakinan:
 *
 *   confidence = e^(avg_logprob) * (1 - no_speech_prob)
 *
 * Nilai ini hanya informatif: **tidak pernah** dipakai untuk menghakimi
 * pengucapan pengguna (BR-SPCH-001). Transkrip dengan keyakinan rendah
 * tetap dikembalikan supaya user bisa memeriksa dan mengeditnya.
 */
export function deriveConfidence(params: {
  avgLogprob?: number | null;
  noSpeechProb?: number | null;
}): number {
  const avgLogprob =
    typeof params.avgLogprob === "number" && Number.isFinite(params.avgLogprob)
      ? params.avgLogprob
      : -0.5;
  const noSpeechProb =
    typeof params.noSpeechProb === "number" &&
    Number.isFinite(params.noSpeechProb)
      ? Math.min(1, Math.max(0, params.noSpeechProb))
      : 0;

  const value = Math.exp(Math.max(-20, Math.min(0, avgLogprob))) * (1 - noSpeechProb);
  return Math.round(value * 1000) / 1000;
}
