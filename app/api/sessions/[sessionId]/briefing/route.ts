import { requireAuth } from "@/lib/auth/session";
import { fail, handleError, newRequestId, ok } from "@/lib/http";
import { toBriefingDto } from "@/lib/sessions/plan-service";
import { getOwnedSession, isValidSessionId } from "@/lib/sessions/service";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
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

    if (!session.plan) {
      return fail(
        "SESSION_STATE_INVALID",
        "Susun rencana wawancara terlebih dahulu sebelum membuka briefing.",
        { requestId },
      );
    }

    return ok(toBriefingDto(session, session.plan), { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
