import { HttpError } from "@/lib/http";

export class ExtractionError extends Error {
  constructor(message = "Berkas tidak dapat dibaca.") {
    super(message);
    this.name = "ExtractionError";
  }
}

export type ExtractedText = {
  text: string;
  sourceType: "pdf" | "docx" | "txt";
};

export async function extractPdfText(buffer: Buffer): Promise<string> {
  const { extractText } = await import("unpdf");
  const result = await extractText(new Uint8Array(buffer), { mergePages: true });
  return result.text;
}

export async function extractDocxText(buffer: Buffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

export function extractTxtText(buffer: Buffer): string {
  return new TextDecoder("utf-8").decode(buffer);
}

/**
 * Ekstraksi teks di memori. Berkas biner tidak pernah ditulis ke disk
 * maupun object storage (BR-DOC-001).
 */
export async function extractTextFromBuffer(
  buffer: Buffer,
  mime: string,
): Promise<ExtractedText> {
  try {
    if (mime === "application/pdf") {
      return { text: await extractPdfText(buffer), sourceType: "pdf" };
    }

    if (
      mime ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      return { text: await extractDocxText(buffer), sourceType: "docx" };
    }

    if (mime === "text/plain") {
      return { text: extractTxtText(buffer), sourceType: "txt" };
    }
  } catch (error) {
    console.error("[interviu] ekstraksi dokumen gagal", {
      mime,
      reason: error instanceof Error ? error.message : "unknown",
    });
    throw new ExtractionError();
  }

  throw new HttpError(
    "VALIDATION_ERROR",
    "Format berkas tidak didukung. Gunakan PDF, DOCX, atau TXT.",
  );
}
