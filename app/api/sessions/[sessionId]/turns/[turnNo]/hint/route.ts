import { requireAuth } from "@/lib/auth/session";
import { turnNumberSchema } from "@/lib/domain/interview";
import { fail, handleError, newRequestId, ok } from "@/lib/http";
import { buildHint } from "@/lib/sessions/hint-service";
import {
  findTurn,
  getOwnedSession,
  isValidSessionId,
} from "@/lib/sessions/service";
import type { TargetLang } from "@/types/plan";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(
  _request: Request,
  context: { params: Promise<{ sessionId: string; turnNo: string }> },
) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });
    const { sessionId, turnNo: rawTurnNo } = await context.params;
    const turnNo = turnNumberSchema.parse(rawTurnNo);

    if (!isValidSessionId(sessionId)) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    const session = await getOwnedSession(sessionId, user.id);
    if (!session) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    // Mode Simulasi tidak boleh memberi bantuan apa pun sebelum laporan
    // (BR-INT-003).
    if (session.mode === "simulation") {
      return fail(
        "FORBIDDEN",
        "Kerangka jawaban hanya tersedia pada mode latihan.",
        { requestId },
      );
    }

    const turn = await findTurn(sessionId, turnNo);
    if (!turn) {
      return fail("NOT_FOUND", "Giliran tidak ditemukan.", { requestId });
    }

    const plan = session.plan;
    const planTopic = plan?.topics.find(
      (topic) => topic.title === turn.topicTitle,
    );

    const hint = await buildHint({
      userId: user.id,
      profileId: session.profileId,
      topicTitle: turn.topicTitle,
      topicFocus: planTopic?.focus ?? turn.topicTitle,
      questionText: turn.questionText,
      targetLang: session.targetLang as TargetLang,
    });

    return ok(hint, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
