import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { languageNotes } from "@/lib/db/schema";
import { updateLanguageNoteSchema } from "@/lib/domain/profile";
import { uuidSchema } from "@/lib/domain/document";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import type { DeleteResponse } from "@/types/api";
import type { LanguageNoteDTO } from "@/types/profile";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = { params: Promise<{ noteId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const { noteId } = await context.params;
    const body = await parseJsonBody(request, updateLanguageNoteSchema);

    const parsedId = uuidSchema.safeParse(noteId);
    if (!parsedId.success) {
      return fail("NOT_FOUND", "Catatan tidak ditemukan.", { requestId });
    }

    const existing = await db
      .select()
      .from(languageNotes)
      .where(
        and(eq(languageNotes.id, parsedId.data), eq(languageNotes.userId, user.id)),
      )
      .limit(1);

    if (!existing[0]) {
      return fail("NOT_FOUND", "Catatan tidak ditemukan.", { requestId });
    }

    const updated = await db
      .update(languageNotes)
      .set({
        ...(body.pattern !== undefined ? { pattern: body.pattern } : {}),
        ...(body.explanationId !== undefined
          ? { explanationId: body.explanationId }
          : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        updatedAt: new Date(),
      })
      .where(eq(languageNotes.id, parsedId.data))
      .returning();

    const row = updated[0];
    if (!row) {
      throw new Error("Gagal memperbarui catatan bahasa.");
    }

    const dto: LanguageNoteDTO = {
      id: row.id,
      targetLang: row.targetLang as LanguageNoteDTO["targetLang"],
      category: row.category as LanguageNoteDTO["category"],
      pattern: row.pattern,
      explanationId: row.explanationId,
      frequency: row.frequency,
      isActive: row.isActive,
      lastSeenAt: row.lastSeenAt.toISOString(),
      createdAt: row.createdAt.toISOString(),
    };

    return ok(dto, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const { noteId } = await context.params;

    const parsedId = uuidSchema.safeParse(noteId);
    if (!parsedId.success) {
      return fail("NOT_FOUND", "Catatan tidak ditemukan.", { requestId });
    }

    const deleted = await db
      .delete(languageNotes)
      .where(
        and(eq(languageNotes.id, parsedId.data), eq(languageNotes.userId, user.id)),
      )
      .returning({ id: languageNotes.id });

    if (deleted.length === 0) {
      return fail("NOT_FOUND", "Catatan tidak ditemukan.", { requestId });
    }

    const response: DeleteResponse = { deleted: true, id: parsedId.data };
    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
