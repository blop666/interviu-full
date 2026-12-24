import { and, eq } from "drizzle-orm";

import { recordAuditEvent } from "@/lib/audit/logger";
import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { documents, jobPostings, sessions } from "@/lib/db/schema";
import { fail, handleError, newRequestId, ok } from "@/lib/http";
import { isValidSessionId } from "@/lib/sessions/service";
import type { DeleteResponse } from "@/types/api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * API-HOME-003 - hapus satu sesi beserta seluruh turunannya.
 *
 * Cascade: `turns`, `answers`, `evaluations`, `corrections`,
 * `pronunciation_results`, dan `reports` ikut hilang karena FK-nya
 * `ON DELETE CASCADE` ke `sessions`.
 *
 * Dokumen & lowongan **tetap** ada sebagai aset pengguna (K-10); hanya
 * penunjuk `session_id`-nya yang dikosongkan supaya tidak ada id sesi
 * yang menggantung.
 */
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ sessionId: string }> },
) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const { sessionId } = await context.params;

    if (!isValidSessionId(sessionId)) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    const owned = await db
      .select({ id: sessions.id, status: sessions.status })
      .from(sessions)
      .where(and(eq(sessions.id, sessionId), eq(sessions.userId, user.id)))
      .limit(1);

    if (!owned[0]) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    await db.transaction(async (tx) => {
      await tx
        .update(documents)
        .set({ sessionId: null, updatedAt: new Date() })
        .where(eq(documents.sessionId, sessionId));

      await tx
        .update(jobPostings)
        .set({ sessionId: null, updatedAt: new Date() })
        .where(eq(jobPostings.sessionId, sessionId));

      await tx.delete(sessions).where(eq(sessions.id, sessionId));
    });

    await recordAuditEvent({
      actorId: user.id,
      action: "session.deleted",
      resourceType: "session",
      resourceId: sessionId,
      metadata: { previousStatus: owned[0].status },
    });

    const response: DeleteResponse = { deleted: true, id: sessionId };
    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
