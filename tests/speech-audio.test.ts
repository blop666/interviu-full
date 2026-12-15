import { describe, expect, it } from "vitest";

import { HttpError } from "@/lib/http";
import {
  ALLOWED_AUDIO_MIME_TYPES,
  assertAudioAcceptable,
  estimateAudioDurationSeconds,
  isAllowedAudioMimeType,
  MAX_AUDIO_BYTES,
  normalizeAudioMimeType,
  readWavDurationSeconds,
} from "@/lib/speech/audio";

describe("validasi audio (BR-SPCH-005)", () => {
  it("menerima MIME type yang diizinkan, termasuk dengan parameter codecs", () => {
    expect(isAllowedAudioMimeType("audio/webm")).toBe(true);
    expect(isAllowedAudioMimeType("audio/webm;codecs=opus")).toBe(true);
    expect(isAllowedAudioMimeType("audio/webm; codecs=opus")).toBe(true);
    expect(isAllowedAudioMimeType("audio/ogg;codecs=opus")).toBe(true);
    expect(isAllowedAudioMimeType("audio/wav")).toBe(true);
    expect(isAllowedAudioMimeType("audio/mp4")).toBe(true);
  });

  it("menolak MIME type di luar allowlist", () => {
    expect(isAllowedAudioMimeType("application/octet-stream")).toBe(false);
    expect(isAllowedAudioMimeType("text/plain")).toBe(false);
    expect(isAllowedAudioMimeType("video/mp4")).toBe(false);
    expect(isAllowedAudioMimeType("")).toBe(false);
  });

  it("menormalkan MIME type ke bagian sebelum titik koma", () => {
    expect(normalizeAudioMimeType("audio/webm;codecs=opus")).toBe("audio/webm");
    expect(normalizeAudioMimeType("AUDIO/WAV")).toBe("audio/wav");
  });

  it("hanya menerima lima format yang diizinkan", () => {
    expect(ALLOWED_AUDIO_MIME_TYPES).toHaveLength(5);
  });

  it("menolak berkas kosong dengan 400 VALIDATION_ERROR", () => {
    try {
      assertAudioAcceptable({ mimeType: "audio/webm", byteLength: 0 });
      throw new Error("seharusnya melempar error");
    } catch (error) {
      expect(error).toBeInstanceOf(HttpError);
      expect((error as HttpError).code).toBe("VALIDATION_ERROR");
      expect((error as HttpError).status).toBe(400);
    }
  });

  it("menolak berkas lebih dari 4 MB dengan 413 PAYLOAD_TOO_LARGE", () => {
    try {
      assertAudioAcceptable({
        mimeType: "audio/webm",
        byteLength: MAX_AUDIO_BYTES + 1,
      });
      throw new Error("seharusnya melempar error");
    } catch (error) {
      expect(error).toBeInstanceOf(HttpError);
      expect((error as HttpError).code).toBe("PAYLOAD_TOO_LARGE");
      expect((error as HttpError).status).toBe(413);
    }
  });

  it("menerima berkas tepat di batas 4 MB", () => {
    expect(() =>
      assertAudioAcceptable({
        mimeType: "audio/webm",
        byteLength: MAX_AUDIO_BYTES,
      }),
    ).not.toThrow();
  });

  it("menolak MIME type salah dengan 400, bukan 413", () => {
    try {
      assertAudioAcceptable({
        mimeType: "application/octet-stream",
        byteLength: MAX_AUDIO_BYTES + 1,
      });
      throw new Error("seharusnya melempar error");
    } catch (error) {
      expect((error as HttpError).code).toBe("VALIDATION_ERROR");
    }
  });
});

describe("estimasi durasi audio", () => {
  it("menghitung durasi dari bitrate nominal WebM/Opus", () => {
    // 32 kbps -> 4 KB = 1 detik.
    expect(estimateAudioDurationSeconds(4000, "audio/webm")).toBe(1);
  });

  it("tidak pernah menghasilkan durasi nol", () => {
    expect(estimateAudioDurationSeconds(10, "audio/webm")).toBeGreaterThanOrEqual(1);
  });

  it("membaca durasi WAV dari header RIFF", () => {
    const sampleRate = 16_000;
    const channels = 1;
    const bitsPerSample = 16;
    const byteRate = (sampleRate * channels * bitsPerSample) / 8;
    const dataSize = byteRate;

    const buffer = new Uint8Array(44 + dataSize);
    const view = new DataView(buffer.buffer);
    const writeTag = (offset: number, tag: string): void => {
      for (let index = 0; index < tag.length; index += 1) {
        view.setUint8(offset + index, tag.charCodeAt(index));
      }
    };

    writeTag(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeTag(8, "WAVE");
    writeTag(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, bitsPerSample / 8, true);
    writeTag(36, "data");
    view.setUint32(40, dataSize, true);

    expect(readWavDurationSeconds(buffer)).toBe(1);
  });

  it("mengembalikan null untuk berkas yang bukan WAV", () => {
    expect(readWavDurationSeconds(new Uint8Array(100))).toBeNull();
  });
});
