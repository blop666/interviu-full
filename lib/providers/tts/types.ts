import type { SpeechTargetLang, TtsPurpose } from "@/types/speech";

export type TtsSynthesisInput = {
  /** Teks yang dibacakan (sudah divalidasi dan dipotong). */
  text: string;
  targetLang: SpeechTargetLang;
  purpose: TtsPurpose;
};

export type TtsSynthesisResult = {
  /** Audio hasil sintesis (MP3). */
  audio: Uint8Array;
  /** MIME type hasil sintesis, selalu `audio/mpeg`. */
  contentType: string;
  /** Durasi audio dalam detik (estimasi dari ukuran MP3 CBR). */
  durationSeconds: number;
  /** Nama penyedia yang benar-benar dipakai. */
  provider: string;
};

/**
 * Kontrak adapter TTS (BR-SPCH-003).
 *
 * Route Handler tidak boleh tahu-menahu SDK vendor; dia hanya mengenal
 * interface ini. Menambah penyedia baru = menambah adapter, bukan
 * mengubah route.
 */
export interface TextToSpeechProvider {
  readonly name: string;
  /** `true` bila environment variable yang dibutuhkan tersedia. */
  isConfigured(): boolean;
  synthesize(input: TtsSynthesisInput): Promise<TtsSynthesisResult>;
}

/**
 * Galat dari adapter TTS. Rantai fallback menangkapnya dan mencoba
 * adaptor berikutnya.
 */
export class TtsProviderError extends Error {
  readonly provider: string;

  constructor(provider: string, reason: string) {
    super(`[tts:${provider}] ${reason}`);
    this.name = "TtsProviderError";
    this.provider = provider;
  }
}
