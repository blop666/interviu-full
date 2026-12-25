import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";
import { generatePlanSchema } from "@/lib/domain/plan";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import {
  generateSessionPlan,
  toSessionPlanDto,
} from "@/lib/sessions/plan-service";
import { getOwnedSession, isValidSessionId } from "@/lib/sessions/service";
import type {
  InterviewLevel,
  SessionMode,
  TargetLang,
} from "@/types/plan";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
/**
 * 120 detik (batas Hobby Vercel = 300 detik).
 *
 * `LLM_TOTAL_TIMEOUT_MS` default 55.000 ms + overhead DB terukur 54 detik
 * di dev. Batas lama 60 detik hanya menyisakan margin 6 detik, dan itu
 * SEBELUM cold start + latency jaringan -> `504 FUNCTION_INVOCATION_TIMEOUT`.
 */
export const maxDuration = 120;

export async function POST(
  request: Request,
  context: { params: Promise<{ sessionId: string }> },
) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });
    const { sessionId } = await context.params;
    const body = await parseJsonBody(request, generatePlanSchema);

    if (!isValidSessionId(sessionId)) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    const session = await getOwnedSession(sessionId, user.id);
    if (!session) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    if (session.status !== "draft") {
      return fail(
        "SESSION_STATE_INVALID",
        "Rencana hanya bisa disusun pada sesi yang masih berstatus draft.",
        { requestId },
      );
    }

    const targetLang = body.targetLang ?? (session.targetLang as TargetLang);
    const level = body.level ?? (session.level as InterviewLevel);
    const mode = body.mode ?? (session.mode as SessionMode);

    const plan = await generateSessionPlan({
      userId: user.id,
      profileId: session.profileId,
      jobPostingId: session.jobPostingId,
      targetLang,
      level,
      mode,
    });

    const updated = await db
      .update(sessions)
      .set({
        plan,
        targetLang,
        level,
        mode,
        lastActivityAt: new Date(),
        updatedAt: new Date(),
      })
      .where(and(eq(sessions.id, sessionId), eq(sessions.userId, user.id)))
      .returning();

    const row = updated[0];
    if (!row) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    return ok(toSessionPlanDto(row, plan), { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
