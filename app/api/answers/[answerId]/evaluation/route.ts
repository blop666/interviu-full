import { and, eq } from "drizzle-orm";
import { after } from "next/server";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { answers, corrections, evaluations, sessions } from "@/lib/db/schema";
import { toEvaluationDto } from "@/lib/evaluation/dto";
import {
  evaluateAnswer,
  reapStaleEvaluation,
} from "@/lib/evaluation/runner";
import { fail, handleError, newRequestId, ok } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(
  _request: Request,
  context: { params: Promise<{ answerId: string }> },
) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const { answerId } = await context.params;

    const answerRows = await db
      .select({
        id: answers.id,
        sessionId: answers.sessionId,
        mode: sessions.mode,
        sessionStatus: sessions.status,
      })
      .from(answers)
      .innerJoin(sessions, eq(sessions.id, answers.sessionId))
      .where(and(eq(answers.id, answerId), eq(answers.userId, user.id)))
      .limit(1);

    const answer = answerRows[0];
    if (!answer) {
      return fail("NOT_FOUND", "Jawaban tidak ditemukan.", { requestId });
    }

    // Mode Simulasi menahan skor & koreksi sampai sesi selesai (BR-INT-003).
    if (answer.mode === "simulation" && answer.sessionStatus === "in_progress") {
      return fail(
        "FORBIDDEN",
        "Hasil evaluasi ditahan sampai sesi simulasi selesai.",
        { requestId },
      );
    }

    const evaluationRows = await db
      .select()
      .from(evaluations)
      .where(eq(evaluations.answerId, answerId))
      .limit(1);

    const evaluation = evaluationRows[0] ?? null;

    if (evaluation && evaluation.status === "evaluating") {
      const reaped = await reapStaleEvaluation(answerId);
      if (reaped) {
        // Reaper memicu ulang evaluasi secara idempoten.
        after(async () => {
          try {
            await evaluateAnswer(answerId);
          } catch (error) {
            console.error("[interviu] reaper evaluasi gagal", {
              answerId,
              reason: error instanceof Error ? error.message : "unknown",
            });
          }
        });
      }
    }

    const correctionRows = evaluation
      ? await db
          .select()
          .from(corrections)
          .where(eq(corrections.evaluationId, evaluation.id))
      : [];

    const dto = toEvaluationDto(evaluation, correctionRows);
    dto.answerId = answerId;

    return ok(dto, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
