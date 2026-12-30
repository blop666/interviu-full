import { after } from "next/server";
import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import {
  answers,
  evaluations,
  pronunciationResults,
  reports,
  sessions,
} from "@/lib/db/schema";
import { reviseAnswerSchema, turnNumberSchema } from "@/lib/domain/interview";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import { evaluateAnswer } from "@/lib/evaluation/runner";
import { linkPronunciationToAnswer } from "@/lib/speech/pronunciation";
import { isValidSessionId, loadOwnedSessionWithTurn } from "@/lib/sessions/service";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(
  request: Request,
  context: { params: Promise<{ sessionId: string; turnNo: string }> },
) {
  const requestId = newRequestId();
  try {
    const user = await requireAuth({ requireConsent: true });
    const { sessionId, turnNo: rawTurnNo } = await context.params;
    const turnNo = turnNumberSchema.parse(rawTurnNo);
    const body = await parseJsonBody(request, reviseAnswerSchema);
    if (!isValidSessionId(sessionId)) {
      return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    }

    const owned = await loadOwnedSessionWithTurn(sessionId, user.id, turnNo);
    if (!owned) return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
    const { session, turn } = owned;
    // Revisi hanya saat sesi masih berjalan. Sesi yang sudah `completed`
    // punya laporan final; mengubah jawabannya di sana membuat laporan
    // tidak sinkron dengan isi sesi.
    if (
      !turn ||
      (session.status !== "in_progress" && session.status !== "partial")
    ) {
      return fail("SESSION_STATE_INVALID", "Jawaban pada sesi ini tidak dapat direvisi.", { requestId });
    }

    const result = await db.transaction(async (tx) => {
      const current = await tx
        .select({ id: answers.id })
        .from(answers)
        .where(and(eq(answers.sessionId, sessionId), eq(answers.turnId, turn.id), eq(answers.userId, user.id)))
        .limit(1);
      const existing = current[0];
      if (!existing) return null;

      await tx.delete(evaluations).where(eq(evaluations.answerId, existing.id));
      await tx.delete(pronunciationResults).where(eq(pronunciationResults.answerId, existing.id));
      const updated = await tx
        .update(answers)
        .set({
          answerText: body.answerText,
          charCount: body.answerText.length,
          inputMode: body.inputMode,
          idempotencyKey: body.idempotencyKey,
          updatedAt: new Date(),
        })
        .where(eq(answers.id, existing.id))
        .returning({ id: answers.id });
      await tx
        .update(sessions)
        .set({ lastActivityAt: new Date(), updatedAt: new Date() })
        .where(and(eq(sessions.id, sessionId), eq(sessions.userId, user.id)));
      // Laporan sesi dibangun idempoten per sesi. Kalau laporan sudah ada,
      // hapus supaya laporan dibangun ulang dari jawaban yang direvisi.
      await tx.delete(reports).where(eq(reports.sessionId, sessionId));
      return updated[0] ?? null;
    });

    if (!result) {
      return fail("SESSION_STATE_INVALID", "Pertanyaan ini belum memiliki jawaban untuk direvisi.", { requestId });
    }

    after(async () => {
      await Promise.allSettled([
        evaluateAnswer(result.id),
        // Hasil pengucapan baru (dari STT revisi) masih `answer_id` null.
        linkPronunciationToAnswer({
          sessionId,
          turnNumber: turn.turnNumber,
          answerId: result.id,
        }),
      ]);
    });

    return ok({ answerId: result.id, turnNumber: turn.turnNumber, evaluationStatus: "pending" as const }, { status: 200, requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
