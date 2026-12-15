import { z } from "zod";

/** Batas unggahan seragam: 4 MB (selaras batas body Vercel 4,5 MB). */
export const MAX_UPLOAD_BYTES = 4_194_304;
export const MIN_TEXT_CHARS = 50;
export const MAX_TEXT_CHARS = 60_000;
export const MAX_CV_PER_SESSION = 1;
export const MAX_SUPPORTING_PER_SESSION = 3;

export const PDF_MIME = "application/pdf";
export const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const TXT_MIME = "text/plain";

export const ALLOWED_MIME_TYPES: Record<
  string,
  { extension: string; magic: string | null }
> = {
  [PDF_MIME]: { extension: ".pdf", magic: "%PDF-" },
  [DOCX_MIME]: { extension: ".docx", magic: "PK\x03\x04" },
  [TXT_MIME]: { extension: ".txt", magic: null },
};

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const uuidSchema = z
  .string()
  .trim()
  .regex(UUID_PATTERN, "Format ID tidak valid.");

export const documentKindSchema = z.enum(["cv", "supporting"]);

export type DocumentKind = z.infer<typeof documentKindSchema>;

export function isAllowedMimeType(mime: string): boolean {
  return Object.prototype.hasOwnProperty.call(ALLOWED_MIME_TYPES, mime);
}

export function allowedExtensions(): string[] {
  return Object.values(ALLOWED_MIME_TYPES).map((rule) => rule.extension);
}

/** Periksa magic bytes berkas (lapis pertama pertahanan sebelum parser). */
export function matchesMagicBytes(
  header: Uint8Array,
  mime: string,
): boolean {
  const rule = ALLOWED_MIME_TYPES[mime];
  if (!rule || !rule.magic) return true;

  const expected = new TextEncoder().encode(rule.magic);
  if (header.length < expected.length) return false;

  for (let index = 0; index < expected.length; index += 1) {
    if (header[index] !== expected[index]) return false;
  }
  return true;
}

/** Buang karakter kontrol berbahaya dan rapatkan whitespace (BR-DOC-003). */
export function normalizeExtractedText(input: string): string {
  return input
    .replace(/\u0000/g, "")
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export type TextValidation =
  | { ok: true; text: string; charCount: number }
  | { ok: false; reason: string };

export function validateExtractedText(raw: string): TextValidation {
  const text = normalizeExtractedText(raw);

  if (text.length < MIN_TEXT_CHARS) {
    return {
      ok: false,
      reason:
        "Teks dokumen terlalu pendek untuk diproses. Tempelkan isi CV secara manual.",
    };
  }

  if (text.length > MAX_TEXT_CHARS) {
    return {
      ok: false,
      reason:
        `Teks dokumen melebihi ${MAX_TEXT_CHARS} karakter. Ringkas CV sebelum mengunggah.`,
    };
  }

  return { ok: true, text, charCount: text.length };
}

export const pasteDocumentSchema = z.object({
  kind: documentKindSchema,
  title: z.string().trim().min(1).max(120).optional(),
  rawText: z.string().trim().min(MIN_TEXT_CHARS).max(MAX_TEXT_CHARS),
  sessionId: uuidSchema.optional(),
});

export type PasteDocumentInput = z.infer<typeof pasteDocumentSchema>;

export function buildPreview(text: string, maxLength = 140): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= maxLength) return flat;
  return `${flat.slice(0, maxLength).trimEnd()}…`;
}
