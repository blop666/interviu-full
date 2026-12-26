import { HttpError } from "@/lib/http";

/** Batas keras rekaman jawaban (BR-SPCH-005). */
export const MAX_AUDIO_BYTES = 4 * 1024 * 1024;

/**
 * Format audio yang diterima (VR-SPCH-001).
 *
 * FE wajib merekam sebagai `audio/webm;codecs=opus`; sisanya adalah
 * cadangan untuk browser yang tidak mendukung WebM.
 */
export const ALLOWED_AUDIO_MIME_TYPES = [
  "audio/webm",
  "audio/ogg",
  "audio/wav",
  "audio/mp4",
  "audio/x-m4a",
] as const;

export type AllowedAudioMimeType = (typeof ALLOWED_AUDIO_MIME_TYPES)[number];

/**
 * Normalisasi MIME type dari header `Content-Type`.
 *
 * `audio/webm;codecs=opus` dan `audio/webm; codecs=opus` harus diterima,
 * sementara `application/octet-stream` atau `text/plain` ditolak.
 */
export function normalizeAudioMimeType(contentType: string): string {
  const base = contentType.split(";")[0]?.trim().toLowerCase() ?? "";
  return base;
}

export function isAllowedAudioMimeType(contentType: string): boolean {
  const base = normalizeAudioMimeType(contentType);
  return (ALLOWED_AUDIO_MIME_TYPES as readonly string[]).includes(base);
}

/**
 * Deteksi format audio dari magic bytes awal buffer.
 *
 * Berguna saat browser mengirim header Content-Type generic
 * atau ekstensi file yang salah dari client.
 */
export function detectAudioMimeType(bytes: Uint8Array): AllowedAudioMimeType | null {
  if (bytes.length >= 4) {
    // EBML container header (WebM)
    if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
      return "audio/webm";
    }
    // OggS container header
    if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) {
      return "audio/ogg";
    }
    // RIFF WAVE header
    if (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes.length >= 12 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x41 &&
      bytes[10] === 0x56 &&
      bytes[11] === 0x45
    ) {
      return "audio/wav";
    }
  }
  if (bytes.length >= 8) {
    // MP4/M4A ftyp box
    const brand = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7]);
    if (brand === "ftyp") {
      return "audio/mp4";
    }
  }
  return null;
}

/**
 * Validasi berkas audio yang masuk.
 *
 * Urutan pemeriksaan penting:
 * 1. MIME tidak diizinkan -> `400 VALIDATION_ERROR`.
 * 2. Ukuran melebihi 4 MB -> `413 PAYLOAD_TOO_LARGE` (bukan
 *    `VALIDATION_ERROR`) supaya FE menampilkan copy "Rekaman terlalu
 *    besar" plus pintasan ke input teks (BR-SPCH-005).
 */
export function assertAudioAcceptable(params: {
  mimeType: string;
  byteLength: number;
}): void {
  if (!isAllowedAudioMimeType(params.mimeType)) {
    throw new HttpError(
      "VALIDATION_ERROR",
      "Format audio tidak didukung. Silakan gunakan input teks.",
    );
  }

  if (params.byteLength === 0) {
    throw new HttpError(
      "VALIDATION_ERROR",
      "Rekaman kosong. Silakan ulangi atau ketik jawabanmu.",
    );
  }

  if (params.byteLength > MAX_AUDIO_BYTES) {
    throw new HttpError(
      "PAYLOAD_TOO_LARGE",
      "Rekaman terlalu besar (maksimal 4 MB). Silakan kirim jawaban lewat teks.",
    );
  }
}

/**
 * Perkiraan bitrate per format (bit per detik).
 *
 * Dipakai hanya sebagai **cadangan** ketika penyedia tidak melaporkan
 * durasi. Nilai FE yang direkomendasikan (WebM/Opus 32 kbps) dipakai
 * sebagai acuan supaya perkiraan tidak terlalu-optimis.
 */
const NOMINAL_BITRATE_BY_MIME: Record<string, number> = {
  "audio/webm": 32_000,
  "audio/ogg": 32_000,
  "audio/wav": 128_000,
  "audio/mp4": 64_000,
  "audio/x-m4a": 64_000,
};

/**
 * Estimasi durasi audio (detik) bila penyedia tidak melaporkannya.
 *
 * Perkiraan ini dipakai hanya untuk pencatatan kuota, jadi harus
 * **konservatif** (tidak lebih kecil dari durasi sebenarnya).
 */
export function estimateAudioDurationSeconds(
  byteLength: number,
  mimeType: string,
): number {
  const base = normalizeAudioMimeType(mimeType);
  const bitrate = NOMINAL_BITRATE_BY_MIME[base] ?? 32_000;
  return Math.max(1, Math.round((byteLength * 8) / bitrate));
}

/**
 * Ambil durasi WAV yang pasti dari header RIFF.
 *
 * Untuk `audio/wav` durasi bisa dihitung persis; format lain tidak
 * bisa tanpa parser container, jadi memakai perkiraan bitrate.
 */
export function readWavDurationSeconds(buffer: Uint8Array): number | null {
  if (buffer.length < 44) return null;

  const view = new DataView(
    buffer.buffer,
    buffer.byteOffset,
    buffer.byteLength,
  );
  const tag = (offset: number): string =>
    String.fromCharCode(
      view.getUint8(offset),
      view.getUint8(offset + 1),
      view.getUint8(offset + 2),
      view.getUint8(offset + 3),
    );

  if (tag(0) !== "RIFF" || tag(8) !== "WAVE") return null;

  const byteRate = view.getUint32(28, true);
  if (!Number.isFinite(byteRate) || byteRate <= 0) return null;

  // `data` chunk biasanya di offset 36, tapi bisa tidak langsung.
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const chunkId = tag(offset);
    const chunkSize = view.getUint32(offset + 4, true);
    if (chunkId === "data") {
      return Math.round(chunkSize / byteRate);
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  return null;
}
