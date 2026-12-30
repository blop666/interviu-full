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
 * Konteks kegagalan penyedia TTS untuk log diagnosa server.
 *
 * Isi field **wajib aman untuk dicatat**: hanya id endpoint, tahap
 * kegagalan, dan kode WebSocket. Jangan pernah menaruh token, cookie,
 * query URL, atau teks pertanyaan di sini.
 */
export type TtsProviderDiagnostics = {
  /** Id endpoint/host yang dicoba (bukan URL lengkap). */
  endpointId?: string;
  /** Tahap gagal: koneksi, handshake, aliran audio, atau waktu habis. */
  stage?: string;
  /** Kode penutup WebSocket (mis. 1006 = abnormal close). */
  code?: number;
  /** Alasan penutup, sudah dibersihkan & dipotong. */
  reason?: string;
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
  readonly diagnostics: TtsProviderDiagnostics;

  constructor(
    provider: string,
    reason: string,
    diagnostics: TtsProviderDiagnostics = {},
  ) {
    super(`[tts:${provider}] ${reason}`);
    this.name = "TtsProviderError";
    this.provider = provider;
    this.diagnostics = diagnostics;
  }
}
