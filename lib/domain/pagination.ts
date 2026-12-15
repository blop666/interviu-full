import { HttpError } from "@/lib/http";

/**
 * Cursor pagination berbasis `(created_at, id)` (BR-HOME-002).
 *
 * Format cursor: base64url dari `createdAt|id`.
 *
 * base64url dipilih (bukan base64 biasa) supaya cursor aman langsung
 * dipakai di query string tanpa `encodeURIComponent` - karakter `+`, `/`,
 * dan `=` pada base64 biasa sering rusak saat disalin manual.
 */
const CURSOR_SEPARATOR = "|";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type PaginationCursor = {
  createdAt: Date;
  id: string;
};

function invalidCursor(): HttpError {
  return new HttpError(
    "VALIDATION_ERROR",
    "Cursor tidak valid. Muat ulang daftar dari halaman pertama.",
  );
}

export function encodeCursor(createdAt: Date, id: string): string {
  const raw = `${createdAt.toISOString()}${CURSOR_SEPARATOR}${id}`;
  return Buffer.from(raw, "utf8").toString("base64url");
}

/**
 * Baca cursor dari client.
 *
 * Cursor rusak (bukan base64, tidak punya format `createdAt|id`, tanggal
 * tidak valid, atau id bukan UUID) -> `400 VALIDATION_ERROR`.
 */
export function decodeCursor(raw: string): PaginationCursor {
  const trimmed = raw.trim();
  if (!trimmed) throw invalidCursor();

  let decoded: string;
  try {
    decoded = Buffer.from(trimmed, "base64url").toString("utf8");
  } catch {
    throw invalidCursor();
  }

  const parts = decoded.split(CURSOR_SEPARATOR);
  if (parts.length !== 2) throw invalidCursor();

  const [createdAtRaw, id] = parts;
  const createdAt = new Date(createdAtRaw);
  if (Number.isNaN(createdAt.getTime())) throw invalidCursor();
  if (!UUID_PATTERN.test(id)) throw invalidCursor();

  return { createdAt, id };
}

/** Batas default & maksimum halaman daftar (VR-HOME-001). */
export const LIST_LIMIT_DEFAULT = 10;
export const LIST_LIMIT_MAX = 30;

export function normalizeLimit(
  raw: number | string | null | undefined,
): number {
  if (raw === null || raw === undefined || raw === "") {
    return LIST_LIMIT_DEFAULT;
  }

  const value = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(value) || !Number.isInteger(value)) {
    throw new HttpError(
      "VALIDATION_ERROR",
      "Parameter limit harus berupa bilangan bulat.",
    );
  }

  if (value < 1 || value > LIST_LIMIT_MAX) {
    throw new HttpError(
      "VALIDATION_ERROR",
      `Parameter limit harus antara 1 sampai ${LIST_LIMIT_MAX}.`,
    );
  }

  return value;
}
