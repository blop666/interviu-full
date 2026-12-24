import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";
import { fail, handleError, newRequestId, ok } from "@/lib/http";
import {
  createTurn,
  generateQuestion,
  pickNextPlanTopic,
} from "@/lib/sessions/advance";
import {
  buildInterviewState,
  getOwnedSession,
  isValidSessionId,
} from "@/lib/sessions/service";
import type { InterviewLevel, TargetLang } from "@/types/plan";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
/**
 * 120 detik (batas Hobby Vercel = 300 detik).
 *
 * Pembuatan pertanyaan pertama memanggil LLM; jalur terukur 10-15 detik
 * di dev, tapi bisa naik saat penyedia sedang lambat.
 */
export const maxDuration = 120;

export async function POST(
  _request: Request,
  context: { params: Promise<{ sessionId: string }> },
) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });
    const { sessionId } = await context.params;

    if (!isValidSessionId(sessionId)) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    const session = await getOwnedSession(sessionId, user.id);
    if (!session) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    // Sesi yang sudah berjalan bersifat idempotent (API-INT-001).
    if (session.status === "in_progress") {
      const state = await buildState(session.id, user.id);
      if (state) return ok(state, { requestId });
    }

    if (session.status !== "draft") {
      return fail(
        "SESSION_STATE_INVALID",
        "Sesi hanya bisa dimulai dari status draft.",
        { requestId },
      );
    }

    if (!session.plan) {
      return fail(
        "SESSION_STATE_INVALID",
        "Susun rencana wawancara terlebih dahulu sebelum memulai sesi.",
        { requestId },
      );
    }

    const topic = pickNextPlanTopic(session.plan, []);

    const question = await generateQuestion({
      userId: user.id,
      targetLang: session.targetLang as TargetLang,
      level: session.level as InterviewLevel,
      mode: session.mode as "practice" | "simulation",
      turnNumber: 1,
      topicTitle: topic.title,
      topicFocus: topic.focus,
      isFollowUp: false,
    });

    await createTurn({
      session,
      turnNumber: 1,
      topicTitle: topic.title,
      topicFocus: topic.focus,
      topicWeight: topic.weight,
      isFollowUp: false,
      question,
    });

    await db
      .update(sessions)
      .set({
        status: "in_progress",
        currentTurn: 1,
        lastActivityAt: new Date(),
        updatedAt: new Date(),
      })
      .where(and(eq(sessions.id, sessionId), eq(sessions.userId, user.id)));

    const state = await buildState(session.id, user.id);
    if (!state) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    return ok(state, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}

async function buildState(sessionId: string, userId: string) {
  return buildInterviewState(sessionId, userId);
}
