import { and, eq } from "drizzle-orm";
import { after } from "next/server";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { answers, evaluations } from "@/lib/db/schema";
import { evaluateAnswer } from "@/lib/evaluation/runner";
import { fail, handleError, newRequestId, ok } from "@/lib/http";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(
  _request: Request,
  context: { params: Promise<{ answerId: string }> },
) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });
    const { answerId } = await context.params;

    const answerRows = await db
      .select({ id: answers.id })
      .from(answers)
      .where(and(eq(answers.id, answerId), eq(answers.userId, user.id)))
      .limit(1);

    if (!answerRows[0]) {
      return fail("NOT_FOUND", "Jawaban tidak ditemukan.", { requestId });
    }

    const evaluationRows = await db
      .select({ id: evaluations.id, status: evaluations.status })
      .from(evaluations)
      .where(eq(evaluations.answerId, answerId))
      .limit(1);

    const evaluation = evaluationRows[0];
    if (!evaluation) {
      return fail("NOT_FOUND", "Evaluasi belum pernah dijalankan.", { requestId });
    }

    if (evaluation.status !== "failed") {
      return fail(
        "SESSION_STATE_INVALID",
        "Ulangi evaluasi hanya bisa dilakukan saat status evaluasi 'failed'.",
        { requestId },
      );
    }

    await db
      .update(evaluations)
      .set({ status: "pending", errorCode: null, updatedAt: new Date() })
      .where(eq(evaluations.id, evaluation.id));

    after(async () => {
      try {
        await evaluateAnswer(answerId);
      } catch (error) {
        console.error("[interviu] retry evaluasi gagal", {
          answerId,
          reason: error instanceof Error ? error.message : "unknown",
        });
      }
    });

    return ok(
      { answerId, status: "evaluating" as const },
      { status: 202, requestId },
    );
  } catch (error) {
    return handleError(error, requestId);
  }
}
