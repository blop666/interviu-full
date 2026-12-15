import { and, count, desc, eq, lt, or } from "drizzle-orm";
import { z } from "zod";

import { withTimeout } from "@/lib/async";
import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { documents, sessions } from "@/lib/db/schema";
import {
  buildPreview,
  isAllowedMimeType,
  matchesMagicBytes,
  MAX_CV_PER_SESSION,
  MAX_SUPPORTING_PER_SESSION,
  MAX_UPLOAD_BYTES,
  pasteDocumentSchema,
  uuidSchema,
  validateExtractedText,
} from "@/lib/domain/document";
import { extractTextFromBuffer } from "@/lib/documents/extractor";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import { assertRateLimit } from "@/lib/rate-limit";
import type { DocumentDTO, DocumentListResponse } from "@/types/document";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UPLOAD_WINDOW_MS = 10 * 60 * 1000;
const UPLOAD_LIMIT = 10;
const EXTRACTION_TIMEOUT_MS = 10_000;

const listQuerySchema = z.object({
  sessionId: uuidSchema.optional(),
  cursor: uuidSchema.optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

type DocumentRow = typeof documents.$inferSelect;

function toDocumentDto(row: DocumentRow): DocumentDTO {
  return {
    id: row.id,
    kind: row.kind as DocumentDTO["kind"],
    title: row.title,
    sourceType: row.sourceType as DocumentDTO["sourceType"],
    charCount: row.charCount,
    previewText: buildPreview(row.extractedText),
    status: row.status as DocumentDTO["status"],
    sessionId: row.sessionId,
    createdAt: row.createdAt.toISOString(),
  };
}

async function sessionBelongsToUser(
  sessionId: string,
  userId: string,
): Promise<boolean> {
  const rows = await db
    .select({ id: sessions.id })
    .from(sessions)
    .where(and(eq(sessions.id, sessionId), eq(sessions.userId, userId)))
    .limit(1);

  return rows.length > 0;
}

async function documentQuotaReached(
  kind: "cv" | "supporting",
  sessionId: string | undefined,
  userId: string,
): Promise<boolean> {
  if (!sessionId) return false;

  const result = await db
    .select({ value: count() })
    .from(documents)
    .where(
      and(
        eq(documents.userId, userId),
        eq(documents.kind, kind),
        eq(documents.sessionId, sessionId),
      ),
    );

  const total = result[0]?.value ?? 0;
  const limit = kind === "cv" ? MAX_CV_PER_SESSION : MAX_SUPPORTING_PER_SESSION;
  return total >= limit;
}

export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });

    await assertRateLimit({
      key: `documents:upload:user:${user.id}`,
      limit: UPLOAD_LIMIT,
      windowMs: UPLOAD_WINDOW_MS,
    });

    const contentType = request.headers.get("content-type") ?? "";
    const isMultipart = contentType.includes("multipart/form-data");

    let kind: "cv" | "supporting";
    let title: string;
    let rawText: string;
    let sourceType: DocumentDTO["sourceType"];
    let sessionId: string | undefined;

    if (isMultipart) {
      const form = await request.formData();
      const file = form.get("file");

      if (!(file instanceof File)) {
        return fail(
          "VALIDATION_ERROR",
          "Berkas tidak ditemukan pada request multipart.",
          { requestId },
        );
      }

      kind = form.get("kind") === "supporting" ? "supporting" : "cv";

      const sessionValue = form.get("sessionId");
      sessionId =
        typeof sessionValue === "string" && sessionValue.length > 0
          ? sessionValue
          : undefined;

      if (file.size > MAX_UPLOAD_BYTES) {
        return fail(
          "PAYLOAD_TOO_LARGE",
          "Ukuran berkas melebihi 4 MB. Ringkas atau kompres berkas sebelum mengunggah.",
          { requestId },
        );
      }

      if (file.size === 0) {
        return fail("VALIDATION_ERROR", "Berkas kosong.", { requestId });
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const mime = file.type || "application/octet-stream";

      if (!isAllowedMimeType(mime)) {
        return fail(
          "VALIDATION_ERROR",
          "Format berkas tidak didukung. Gunakan PDF, DOCX, atau TXT.",
          { requestId },
        );
      }

      if (!matchesMagicBytes(new Uint8Array(buffer.subarray(0, 8)), mime)) {
        return fail(
          "VALIDATION_ERROR",
          "Isi berkas tidak sesuai dengan format yang dipilih.",
          { requestId },
        );
      }

      const extracted = await withTimeout(
        extractTextFromBuffer(buffer, mime),
        EXTRACTION_TIMEOUT_MS,
        "Ekstraksi dokumen melebihi batas waktu.",
      );

      rawText = extracted.text;
      sourceType = extracted.sourceType;
      title = (form.get("title") as string | null)?.trim() || file.name;
    } else {
      const body = await parseJsonBody(request, pasteDocumentSchema);
      kind = body.kind;
      rawText = body.rawText;
      sourceType = "paste";
      sessionId = body.sessionId;
      title =
        body.title?.trim() || (kind === "cv" ? "CV Tempel" : "Dokumen Tempel");
    }

    if (sessionId) {
      const parsedSessionId = uuidSchema.safeParse(sessionId);
      if (!parsedSessionId.success) {
        return fail("VALIDATION_ERROR", "Format sessionId tidak valid.", {
          requestId,
        });
      }

      const owned = await sessionBelongsToUser(sessionId, user.id);
      if (!owned) {
        return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
      }
    }

    const quotaReached = await documentQuotaReached(kind, sessionId, user.id);
    if (quotaReached) {
      return fail(
        "CONFLICT",
        kind === "cv"
          ? "CV untuk sesi ini sudah ada. Hapus dokumen lama sebelum mengunggah yang baru."
          : "Jumlah dokumen tambahan untuk sesi ini sudah mencapai batas 3 dokumen.",
        { requestId },
      );
    }

    const validation = validateExtractedText(rawText);
    if (!validation.ok) {
      return fail("VALIDATION_ERROR", validation.reason, { requestId });
    }

    const inserted = await db
      .insert(documents)
      .values({
        userId: user.id,
        sessionId: sessionId ?? null,
        kind,
        title: title.slice(0, 120),
        sourceType,
        extractedText: validation.text,
        charCount: validation.charCount,
        status: "extracted",
      })
      .returning();

    const created = inserted[0];
    if (!created) {
      throw new Error("Gagal menyimpan dokumen.");
    }

    return ok(toDocumentDto(created), { status: 201, requestId });
  } catch (error) {
    if (error instanceof Error && error.name === "ExtractionError") {
      return fail(
        "EXTRACTION_FAILED",
        "Berkas tidak dapat dibaca (mungkin berupa gambar hasil scan). Silakan tempel teks CV secara manual.",
        { requestId },
      );
    }

    return handleError(error, requestId);
  }
}

export async function GET(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const url = new URL(request.url);

    const parsed = listQuerySchema.safeParse({
      sessionId: url.searchParams.get("sessionId") ?? undefined,
      cursor: url.searchParams.get("cursor") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
    });

    if (!parsed.success) {
      return fail("VALIDATION_ERROR", "Parameter query tidak valid.", {
        requestId,
      });
    }

    const filters = [eq(documents.userId, user.id)];

    if (parsed.data.sessionId) {
      filters.push(eq(documents.sessionId, parsed.data.sessionId));
    }

    if (parsed.data.cursor) {
      const cursorRows = await db
        .select({ createdAt: documents.createdAt })
        .from(documents)
        .where(eq(documents.id, parsed.data.cursor))
        .limit(1);

      const cursor = cursorRows[0];
      if (cursor) {
        filters.push(
          or(
            lt(documents.createdAt, cursor.createdAt),
            and(
              eq(documents.createdAt, cursor.createdAt),
              lt(documents.id, parsed.data.cursor),
            ),
          )!,
        );
      }
    }

    const rows = await db
      .select()
      .from(documents)
      .where(and(...filters))
      .orderBy(desc(documents.createdAt), desc(documents.id))
      .limit(parsed.data.limit + 1);

    const hasMore = rows.length > parsed.data.limit;
    const page = hasMore ? rows.slice(0, parsed.data.limit) : rows;

    const response: DocumentListResponse = {
      items: page.map(toDocumentDto),
      nextCursor: hasMore ? (page[page.length - 1]?.id ?? null) : null,
    };

    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
