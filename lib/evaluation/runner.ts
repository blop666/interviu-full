import { and, eq, ne } from "drizzle-orm";

import { db } from "@/lib/db";
import { answers, corrections, evaluations, sessions, turns } from "@/lib/db/schema";
import {
  runCoreEvaluation,
  scaleAspect,
  scaleAspects,
} from "@/lib/evaluation/core";
import type { TargetLang } from "@/types/plan";

export { scaleAspect, scaleAspects };

/** Ambang waktu sebelum evaluasi `evaluating` dianggap menggantung (BR-EVAL-007). */
export const EVALUATION_STALE_MINUTES = 2;

export const EVALUATION_STALE_MS = EVALUATION_STALE_MINUTES * 60 * 1000;

type AnswerContext = {
  answerId: string;
  sessionId: string;
  userId: string;
  answerText: string;
  questionText: string;
  topicTitle: string;
  targetLang: TargetLang;
};

async function loadContext(answerId: string): Promise<AnswerContext | null> {
  const rows = await db
    .select({
      answerId: answers.id,
      sessionId: answers.sessionId,
      userId: answers.userId,
      answerText: answers.answerText,
      questionText: turns.questionText,
      topicTitle: turns.topicTitle,
    })
    .from(answers)
    .innerJoin(turns, eq(turns.id, answers.turnId))
    .where(eq(answers.id, answerId))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  const sessionRows = await db
    .select({ targetLang: sessions.targetLang })
    .from(sessions)
    .where(eq(sessions.id, row.sessionId))
    .limit(1);

  return {
    answerId: row.answerId,
    sessionId: row.sessionId,
    userId: row.userId,
    answerText: row.answerText,
    questionText: row.questionText,
    topicTitle: row.topicTitle,
    targetLang: (sessionRows[0]?.targetLang ?? "en-US") as TargetLang,
  };
}

/**
 * Jalankan evaluasi satu jawaban (isi + bahasa).
 *
 * Dijalankan lewat Next.js `after()` sehingga respons ke pengguna terkirim
 * lebih dulu (BR-EVAL-007). Fungsi ini idempoten: evaluasi yang sudah `ready`
 * tidak diulang, dan hanya satu pemanggilan yang boleh mengklaim evaluasi
 * berstatus `pending`/`failed` pada satu waktu.
 */
export async function evaluateAnswer(answerId: string): Promise<void> {
  const context = await loadContext(answerId);
  if (!context) {
    console.error("[interviu] evaluateAnswer: jawaban tidak ditemukan", {
      answerId,
    });
    return;
  }

  const existing = await db
    .select({ id: evaluations.id, status: evaluations.status })
    .from(evaluations)
    .where(eq(evaluations.answerId, answerId))
    .limit(1);

  if (existing[0]?.status === "ready") return;

  const upserted = await db
    .insert(evaluations)
    .values({
      answerId: context.answerId,
      sessionId: context.sessionId,
      status: "evaluating",
      model: "",
    })
    .onConflictDoUpdate({
      target: evaluations.answerId,
      set: {
        status: "evaluating",
        errorCode: null,
        updatedAt: new Date(),
      },
      // Pemeriksaan `ready` di atas tidak cukup untuk dua `after()` yang
      // berjalan bersamaan. Pemanggilan kedua harus menunggu upsert pertama,
      // lalu tidak mendapat baris bila evaluasi sudah diklaim `evaluating`.
      where: ne(evaluations.status, "evaluating"),
    })
    .returning({ id: evaluations.id });

  // Konflik dengan evaluator yang sedang berjalan menghasilkan RETURNING
  // kosong. Jangan memanggil LLM dua kali untuk answer yang sama.
  const evaluationId = upserted[0]?.id;
  if (!evaluationId) return;

  try {
    const result = await runCoreEvaluation({
      targetLang: context.targetLang,
      questionText: context.questionText,
      answerText: context.answerText,
      topicTitle: context.topicTitle,
      userId: context.userId,
      sessionId: context.sessionId,
    });

    await db.transaction(async (tx) => {
      await tx.delete(corrections).where(eq(corrections.answerId, context.answerId));

      if (result.corrections.length > 0) {
        await tx.insert(corrections).values(
          result.corrections.map((correction) => ({
            evaluationId: evaluationId ?? context.answerId,
            answerId: context.answerId,
            category: correction.category,
            originalQuote: correction.originalQuote,
            suggestedFix: correction.suggestedFix,
            explanationId: correction.explanationId,
            status: correction.status,
          })),
        );
      }

      await tx
        .update(evaluations)
        .set({
          status: "ready",
          contentScore: result.contentScore,
          contentAspects: result.contentAspects,
          contentFeedback: result.contentFeedback,
          languageScore: result.languageScore,
          languageAspects: result.languageAspects,
          errorCode: null,
          updatedAt: new Date(),
        })
        .where(eq(evaluations.answerId, context.answerId));
    });
  } catch (error) {
    await db
      .update(evaluations)
      .set({
        status: "failed",
        errorCode: "EVALUATION_INVALID_OUTPUT",
        updatedAt: new Date(),
      })
      .where(eq(evaluations.answerId, context.answerId));

    console.error("[interviu] evaluasi gagal", {
      answerId,
      reason: error instanceof Error ? error.message : "unknown",
    });
  }
}

/**
 * Reaper: bila evaluasi menggantung pada status `evaluating` lebih dari 2
 * menit (instance di-restart), evaluasi diulang secara idempoten.
 */
export async function reapStaleEvaluation(answerId: string): Promise<boolean> {
  const rows = await db
    .select({
      id: evaluations.id,
      status: evaluations.status,
      updatedAt: evaluations.updatedAt,
    })
    .from(evaluations)
    .where(eq(evaluations.answerId, answerId))
    .limit(1);

  const row = rows[0];
  if (!row) return false;
  if (row.status !== "evaluating") return false;

  const staleSince = row.updatedAt.getTime() + EVALUATION_STALE_MS;
  if (Date.now() < staleSince) return false;

  await db
    .update(evaluations)
    .set({ status: "pending", updatedAt: new Date() })
    .where(
      and(eq(evaluations.id, row.id), eq(evaluations.status, "evaluating")),
    );

  return true;
}
