import { and, eq } from "drizzle-orm";

import { recordAuditEvent } from "@/lib/audit/logger";
import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import { uuidSchema } from "@/lib/domain/document";
import { fail, handleError, newRequestId, ok } from "@/lib/http";
import type { DeleteResponse } from "@/types/api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = { params: Promise<{ documentId: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const { documentId } = await context.params;

    const parsedId = uuidSchema.safeParse(documentId);
    if (!parsedId.success) {
      return fail("NOT_FOUND", "Dokumen tidak ditemukan.", { requestId });
    }

    const rows = await db
      .select({ id: documents.id })
      .from(documents)
      .where(and(eq(documents.id, parsedId.data), eq(documents.userId, user.id)))
      .limit(1);

    if (rows.length === 0) {
      return fail("NOT_FOUND", "Dokumen tidak ditemukan.", { requestId });
    }

    await db
      .delete(documents)
      .where(and(eq(documents.id, parsedId.data), eq(documents.userId, user.id)));

    await recordAuditEvent({
      actorId: user.id,
      action: "document.deleted",
      resourceType: "document",
      resourceId: parsedId.data,
      metadata: {},
    });

    const response: DeleteResponse = { deleted: true, id: parsedId.data };
    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
