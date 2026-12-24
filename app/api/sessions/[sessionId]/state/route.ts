import { requireAuth } from "@/lib/auth/session";
import { fail, handleError, newRequestId, ok } from "@/lib/http";
import { ensureSessionProgress } from "@/lib/sessions/advance";
import {
  loadTurnsWithAnswers,
  maintainOwnedSession,
  isValidSessionId,
  toInterviewState,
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

    if (!isValidSessionId(sessionId)) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    // Lazy check `abandoned` (sesi idle > 2 jam) + touch `last_activity_at`
    // + baca sesi, semuanya dalam SATU query. Endpoint ini dipanggil FE
    // tiap 1-2 detik sambil menunggu giliran berikutnya (EXEC-016).
    const session = await maintainOwnedSession(sessionId, user.id);
    if (!session) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    // Lazy repair: kalau proses background gagal membuat giliran
    // berikutnya, susun sekarang (hanya saat memang dibutuhkan).
    const repaired = await ensureSessionProgress(session);

    // Grafik giliran + jawaban + status evaluasi dalam SATU query.
    const items = await loadTurnsWithAnswers(sessionId);

    return ok(toInterviewState(repaired, items), { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
