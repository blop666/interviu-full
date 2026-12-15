import { and, asc, eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import { answers, evaluations, sessions, turns } from "@/lib/db/schema";
import type {
  AnswerSummaryDTO,
  EvaluationStatus,
  InterviewStateDTO,
  TurnDTO,
} from "@/types/interview";
import type {
  InterviewLevel,
  SessionMode,
  SessionStatus,
  SessionSummaryDTO,
  TargetLang,
} from "@/types/plan";

export type SessionRow = typeof sessions.$inferSelect;
export type TurnRow = typeof turns.$inferSelect;
export type AnswerRow = typeof answers.$inferSelect;
export type EvaluationRow = typeof evaluations.$inferSelect;

export function toSessionSummary(row: SessionRow): SessionSummaryDTO {
  return {
    id: row.id,
    status: row.status as SessionStatus,
    targetLang: row.targetLang as TargetLang,
    level: row.level as InterviewLevel,
    mode: row.mode as SessionMode,
    currentTurn: row.currentTurn,
    createdAt: row.createdAt.toISOString(),
  };
}

/** Ambil sesi milik pengguna. Sumber daya milik orang lain = 404 (bukan 403). */
export async function getOwnedSession(
  sessionId: string,
  userId: string,
): Promise<SessionRow | null> {
  const rows = await db
    .select()
    .from(sessions)
    .where(and(eq(sessions.id, sessionId), eq(sessions.userId, userId)))
    .limit(1);

  return rows[0] ?? null;
}

export type TurnWithAnswer = {
  turn: TurnRow;
  answer: AnswerRow | null;
  evaluationStatus: EvaluationStatus;
};

export async function loadTurnsWithAnswers(
  sessionId: string,
): Promise<TurnWithAnswer[]> {
  const turnRows = await db
    .select()
    .from(turns)
    .where(eq(turns.sessionId, sessionId))
    .orderBy(asc(turns.turnNumber));

  if (turnRows.length === 0) return [];

  const answerRows = await db
    .select()
    .from(answers)
    .where(eq(answers.sessionId, sessionId));

  const evaluationRows = await db
    .select({
      answerId: evaluations.answerId,
      status: evaluations.status,
    })
    .from(evaluations)
    .where(eq(evaluations.sessionId, sessionId));

  const answerByTurnId = new Map(answerRows.map((row) => [row.turnId, row]));
  const evaluationByAnswerId = new Map(
    evaluationRows.map((row) => [row.answerId, row.status]),
  );

  return turnRows.map((turn) => {
    const answer = answerByTurnId.get(turn.id) ?? null;
    const evaluationStatus = answer
      ? ((evaluationByAnswerId.get(answer.id) ?? "pending") as EvaluationStatus)
      : "pending";

    return { turn, answer, evaluationStatus };
  });
}

export function toTurnDto(item: TurnWithAnswer): TurnDTO {
  const answer: AnswerSummaryDTO | null = item.answer
    ? {
        id: item.answer.id,
        answerText: item.answer.answerText,
        inputMode: item.answer.inputMode as "text" | "voice",
        charCount: item.answer.charCount,
        evaluationStatus: item.evaluationStatus,
      }
    : null;

  return {
    id: item.turn.id,
    turnNumber: item.turn.turnNumber,
    topicTitle: item.turn.topicTitle,
    questionText: item.turn.questionText,
    isFollowUp: item.turn.isFollowUp,
    delivery: { tone: item.turn.deliveryTone as TurnDTO["delivery"]["tone"] },
    decisionNote: item.turn.decisionNote ?? "",
    answer,
  };
}

export async function buildInterviewState(
  sessionId: string,
  userId: string,
): Promise<InterviewStateDTO | null> {
  const session = await getOwnedSession(sessionId, userId);
  if (!session) return null;

  const items = await loadTurnsWithAnswers(sessionId);

  return {
    sessionId: session.id,
    status: session.status as SessionStatus,
    mode: session.mode as SessionMode,
    targetLang: session.targetLang as TargetLang,
    level: session.level as InterviewLevel,
    currentTurn: session.currentTurn,
    totalTurns: 6,
    turns: items.map(toTurnDto),
  };
}

/** Jawaban lama dengan idempotencyKey sama (retry / double-click). */
export async function findAnswerByIdempotencyKey(
  userId: string,
  idempotencyKey: string,
): Promise<AnswerRow | null> {
  const rows = await db
    .select()
    .from(answers)
    .where(
      and(
        eq(answers.userId, userId),
        eq(answers.idempotencyKey, idempotencyKey),
      ),
    )
    .limit(1);

  return rows[0] ?? null;
}

export async function findAnswerByTurn(
  sessionId: string,
  turnId: string,
): Promise<AnswerRow | null> {
  const rows = await db
    .select()
    .from(answers)
    .where(and(eq(answers.sessionId, sessionId), eq(answers.turnId, turnId)))
    .limit(1);

  return rows[0] ?? null;
}

/** Status evaluasi untuk satu jawaban ("pending" bila belum ada baris). */
export async function findEvaluationStatusByAnswer(
  answerId: string,
): Promise<EvaluationStatus> {
  const rows = await db
    .select({ status: evaluations.status })
    .from(evaluations)
    .where(eq(evaluations.answerId, answerId))
    .limit(1);

  return (rows[0]?.status ?? "pending") as EvaluationStatus;
}

export async function findAnswersBySession(
  sessionId: string,
): Promise<AnswerRow[]> {
  return db.select().from(answers).where(eq(answers.sessionId, sessionId));
}

export async function findEvaluationsBySession(
  sessionId: string,
): Promise<EvaluationRow[]> {
  return db.select().from(evaluations).where(eq(evaluations.sessionId, sessionId));
}

export async function findTurn(
  sessionId: string,
  turnNumber: number,
): Promise<TurnRow | null> {
  const rows = await db
    .select()
    .from(turns)
    .where(
      and(eq(turns.sessionId, sessionId), eq(turns.turnNumber, turnNumber)),
    )
    .limit(1);

  return rows[0] ?? null;
}

export async function findTurnsByIds(turnIds: string[]): Promise<TurnRow[]> {
  if (turnIds.length === 0) return [];
  return db.select().from(turns).where(inArray(turns.id, turnIds));
}
