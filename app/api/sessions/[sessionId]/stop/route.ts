import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";
import { fail, handleError, newRequestId, ok } from "@/lib/http";
import {
  findAnswersBySession,
  getOwnedSession,
  isValidSessionId,
} from "@/lib/sessions/service";
import type { StopSessionResponse } from "@/types/interview";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(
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

    const session = await getOwnedSession(sessionId, user.id);
    if (!session) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    const answerRows = await findAnswersBySession(sessionId);
    const answeredCount = answerRows.length;

    const status =
      session.status === "completed" || session.status === "partial"
        ? session.status
        : answeredCount > 0
          ? "partial"
          : "abandoned";

    if (status !== session.status) {
      await db
        .update(sessions)
        .set({
          status,
          lastActivityAt: new Date(),
          updatedAt: new Date(),
        })
        .where(and(eq(sessions.id, sessionId), eq(sessions.userId, user.id)));
    }

    const response: StopSessionResponse = {
      sessionId,
      status,
      answeredCount,
    };

    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
