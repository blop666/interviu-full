import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";
import { fail, handleError, newRequestId, ok } from "@/lib/http";
import { ensureSessionProgress } from "@/lib/sessions/advance";
import { markAbandonedSession } from "@/lib/sessions/abandon";
import {
  buildInterviewState,
  getOwnedSession,
} from "@/lib/sessions/service";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(
  _request: Request,
  context: { params: Promise<{ sessionId: string }> },
) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const { sessionId } = await context.params;

    // Lazy check untuk satu sesi: sesi idle > 2 jam menjadi `abandoned`.
    await markAbandonedSession(sessionId, user.id);

    const session = await getOwnedSession(sessionId, user.id);
    if (!session) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    // Lazy repair: kalau proses background gagal membuat giliran
    // berikutnya, susun sekarang (hanya saat memang dibutuhkan).
    const repaired = await ensureSessionProgress(session);

    if (repaired.status === "in_progress") {
      await db
        .update(sessions)
        .set({ lastActivityAt: new Date() })
        .where(and(eq(sessions.id, sessionId), eq(sessions.userId, user.id)));
    }

    const state = await buildInterviewState(sessionId, user.id);
    if (!state) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    return ok(state, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
