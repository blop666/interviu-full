import { describe, expect, it } from "vitest";

import {
  buildPreview,
  isAllowedMimeType,
  matchesMagicBytes,
  MAX_UPLOAD_BYTES,
  normalizeExtractedText,
  validateExtractedText,
} from "@/lib/domain/document";

describe("validasi berkas", () => {
  it("hanya menerima PDF, DOCX, dan TXT", () => {
    expect(isAllowedMimeType("application/pdf")).toBe(true);
    expect(
      isAllowedMimeType(
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ),
    ).toBe(true);
    expect(isAllowedMimeType("text/plain")).toBe(true);
    expect(isAllowedMimeType("application/zip")).toBe(false);
    expect(isAllowedMimeType("text/html")).toBe(false);
  });

  it("memverifikasi magic bytes PDF", () => {
    const header = new TextEncoder().encode("%PDF-1.7\n...");
    expect(matchesMagicBytes(header, "application/pdf")).toBe(true);
    expect(
      matchesMagicBytes(new TextEncoder().encode("MZ..."), "application/pdf"),
    ).toBe(false);
  });

  it("memverifikasi magic bytes DOCX", () => {
    const header = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x00]);
    expect(
      matchesMagicBytes(
        header,
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ),
    ).toBe(true);
  });

  it("TXT tidak punya magic bytes khusus", () => {
    expect(matchesMagicBytes(new Uint8Array([1, 2, 3]), "text/plain")).toBe(
      true,
    );
  });

  it("batas unggahan 4 MB", () => {
    expect(MAX_UPLOAD_BYTES).toBe(4_194_304);
  });
});

describe("normalisasi teks ekstraksi", () => {
  it("membuang karakter kontrol", () => {
    expect(normalizeExtractedText("A\u0000B\u0007C")).toBe("ABC");
  });

  it("merapatkan spasi dan baris kosong berlebih", () => {
    expect(normalizeExtractedText("A   B\n\n\n\nC")).toBe("A B\n\nC");
  });
});

describe("validasi panjang teks", () => {
  it("menolak teks terlalu pendek", () => {
    const result = validateExtractedText("pendek");
    expect(result.ok).toBe(false);
  });

  it("menerima teks dalam rentang yang sah", () => {
    const result = validateExtractedText("a".repeat(200));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.charCount).toBe(200);
    }
  });

  it("menolak teks terlalu panjang", () => {
    const result = validateExtractedText("a".repeat(60_001));
    expect(result.ok).toBe(false);
  });
});

describe("buildPreview", () => {
  it("memotong preview dan menambahkan elipsis", () => {
    const preview = buildPreview("x".repeat(300), 50);
    expect(preview.length).toBeLessThanOrEqual(51);
    expect(preview.endsWith("…")).toBe(true);
  });
});
