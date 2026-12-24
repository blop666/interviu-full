import { and, eq, inArray } from "drizzle-orm";

import { db, sql } from "@/lib/db";
import { answers, evaluations, sessions, turns } from "@/lib/db/schema";
import { toTimestamp } from "@/lib/db/timestamp";
import { UUID_PATTERN } from "@/lib/domain/document";
import { ABANDON_IDLE_MINUTES } from "@/lib/sessions/abandon";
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

/**
 * Id sesi harus berupa UUID.
 *
 * Tanpa pemeriksaan ini, id berbentuk bebas (mis. `stub-session-001`)
 * diteruskan ke PostgreSQL dan membuat query melempar
 * `22P02 invalid input syntax for type uuid` - yang berubah jadi HTTP 500
 * di router Next.js, bukan 404. Aturan proyek: sumber daya yang tidak ada
 * (atau milik orang lain) harus balas **404**, bukan 500 (EXEC-018).
 */
export function isValidSessionId(sessionId: string): boolean {
  return UUID_PATTERN.test(sessionId);
}

/* ------------------------------------------------------------------ *
 * Query gabungan (satu statement = satu round-trip)                   *
 *                                                                       *
 * Jalur "kirim jawaban" sebelumnya memakai 8 round-trip berurutan ke   *
 * Supabase Pooler (PgBouncer). Koneksi baru ke poolerazelebih ~1,6 s, *
 * jadi setiap round-trip tambahan mahal. SQL di bawah sudah diukur    *
 * lewat benchmark (docs/EXECUTION_LOG.md EXEC-016):                   *
 *   auth+consent 437 ms | sesi+giliran ∥ jawaban 437 ms                *
 *   sisip+touch 438 ms | graf giliran 443 ms                            *
 * ------------------------------------------------------------------ */

/** Sesi milik pengguna + giliran yang diminta (LEFT JOIN, 1 query). */
const SQL_SESSION_TURN = `
  select
    s.id, s.user_id, s.target_lang, s.level, s.mode, s.status, s.current_turn,
    s.document_id, s.job_posting_id, s.profile_id, s.plan_json,
    s.last_activity_at, s.created_at, s.updated_at,
    t.id as turn_id, t.turn_number, t.topic_title, t.topic_weight,
    t.question_text, t.is_follow_up, t.delivery_tone, t.decision_note,
    t.created_at as turn_created_at
  from sessions s
  left join turns t on t.session_id = s.id and t.turn_number = $2
  where s.id = $1 and s.user_id = $3
  limit 1
`;

/**
 * Jawaban lama: sama `idempotencyKey` (retry) ATAU giliran yang sama
 * (double-click). Dua-duanya dicek dalam SATU query.
 */
const SQL_EXISTING_ANSWERS = `
  select
    a.id, a.session_id, a.turn_id, a.user_id, a.answer_text, a.char_count,
    a.input_mode, a.idempotency_key, a.created_at, a.updated_at,
    (a.user_id = $1 and a.idempotency_key = $2) as by_key
  from answers a
  where (a.user_id = $1 and a.idempotency_key = $2)
     or (a.user_id = $1 and a.session_id = $3
         and a.turn_id = (select t.id from turns t where t.session_id = $3 and t.turn_number = $4))
  limit 2
`;

/**
 * Sisip jawaban + sentuh sesi dalam SATU round-trip (CTE).
 *
 * `on conflict do nothing` menjaga agar double-click / retry paralel tidak
 * menghasilkan baris ganda (unique index `(user_id, idempotency_key)` dan
 * `(session_id, turn_id)` keduanya ditangani). Sesi hanya disentuh bila
 * baris benar-benar tersimpan (`exists (select 1 from ins)`).
 */
const SQL_INSERT_ANSWER = `
  with ins as (
    insert into answers (
      id, session_id, turn_id, user_id, answer_text, char_count,
      input_mode, idempotency_key, created_at, updated_at
    )
    values (
      $1::uuid, $2::uuid, $3::uuid, $4::uuid, $5::text, $6::int, $7::text, $8::text,
      now(), now()
    )
    on conflict do nothing
    returning id, session_id, turn_id, user_id, answer_text, char_count,
              input_mode, idempotency_key, created_at, updated_at
  ), touched as (
    update sessions
    set last_activity_at = now(), updated_at = now()
    where id = $2::uuid and user_id = $4::uuid
      and exists (select 1 from ins)
    returning id
  )
  select ins.*, (select count(*)::int from touched) as touched
  from ins
`;

/** Grafik giliran + jawaban + status evaluasi (1 query). */
const SQL_INTERVIEW_GRAPH = `
  select
    t.id as turn_id, t.session_id as turn_session_id, t.turn_number, t.topic_title,
    t.topic_weight, t.question_text, t.is_follow_up, t.delivery_tone,
    t.decision_note, t.created_at as turn_created_at,
    a.id as answer_id, a.session_id as answer_session_id, a.turn_id as answer_turn_id,
    a.user_id as answer_user_id, a.answer_text, a.char_count, a.input_mode,
    a.idempotency_key, a.created_at as answer_created_at, a.updated_at as answer_updated_at,
    e.status as evaluation_status
  from turns t
  left join answers a on a.session_id = t.session_id and a.turn_id = t.id
  left join evaluations e on e.answer_id = a.id
  where t.session_id = $1
  order by t.turn_number asc
`;

/**
 * Lazy check + touch sesi milik pengguna dalam SATU statement.
 *
 * Menggantikan 3 query terpisah (tandai abandoned, baca sesi, sentuh
 * `last_activity_at`). `RETURNING` memberi nilai SESUDAH perubahan, jadi
 * status `abandoned` langsung terlihat oleh pemanggil.
 *
 * `updated_at` sengaja TIDAK disentuh pada touch biasa: nilai itu dipakai
 * `ensureSessionProgress` sebagai tanda "pekerjaan latar masih berjalan"
 * (grace 90 detik).
 */
const SQL_MAINTAIN_SESSION = `
  update sessions
  set
    status = case
      when status = 'in_progress'
        and last_activity_at < now() - interval '${ABANDON_IDLE_MINUTES} minutes'
        then 'abandoned'
      else status
    end,
    updated_at = case
      when status = 'in_progress'
        and last_activity_at < now() - interval '${ABANDON_IDLE_MINUTES} minutes'
        then now()
      else updated_at
    end,
    last_activity_at = case
      when status = 'in_progress'
        and last_activity_at >= now() - interval '${ABANDON_IDLE_MINUTES} minutes'
        then now()
      else last_activity_at
    end
  where id = $1 and user_id = $2
  returning id, user_id, target_lang, level, mode, status, current_turn,
            document_id, job_posting_id, profile_id, plan_json,
            last_activity_at, created_at, updated_at
`;

type RawSessionTurn = {
  id: string;
  user_id: string;
  target_lang: string;
  level: string;
  mode: string;
  status: string;
  current_turn: number;
  document_id: string | null;
  job_posting_id: string | null;
  profile_id: string | null;
  plan_json: SessionRow["plan"];
  last_activity_at: Date;
  created_at: Date;
  updated_at: Date;
  turn_id: string | null;
  turn_number: number | null;
  topic_title: string | null;
  topic_weight: string | null;
  question_text: string | null;
  is_follow_up: boolean | null;
  delivery_tone: string | null;
  decision_note: string | null;
  turn_created_at: Date | null;
};

type RawAnswer = {
  id: string;
  session_id: string;
  turn_id: string;
  user_id: string;
  answer_text: string;
  char_count: number;
  input_mode: string;
  idempotency_key: string;
  created_at: Date;
  updated_at: Date;
  by_key?: boolean;
};

type RawGraphRow = {
  turn_id: string;
  turn_session_id: string;
  turn_number: number;
  topic_title: string;
  topic_weight: string;
  question_text: string;
  is_follow_up: boolean;
  delivery_tone: string;
  decision_note: string | null;
  turn_created_at: Date;
  answer_id: string | null;
  answer_session_id: string | null;
  answer_turn_id: string | null;
  answer_user_id: string | null;
  answer_text: string | null;
  char_count: number | null;
  input_mode: string | null;
  idempotency_key: string | null;
  answer_created_at: Date | null;
  answer_updated_at: Date | null;
  evaluation_status: string | null;
};

function toSessionRow(row: RawSessionTurn): SessionRow {
  return {
    id: row.id,
    userId: row.user_id,
    targetLang: row.target_lang,
    level: row.level,
    mode: row.mode,
    status: row.status,
    currentTurn: row.current_turn,
    documentId: row.document_id,
    jobPostingId: row.job_posting_id,
    profileId: row.profile_id,
    plan: row.plan_json ?? null,
    lastActivityAt: toTimestamp(row.last_activity_at),
    createdAt: toTimestamp(row.created_at),
    updatedAt: toTimestamp(row.updated_at),
  };
}

function toTurnRow(row: RawSessionTurn): TurnRow | null {
  if (!row.turn_id) return null;

  return {
    id: row.turn_id,
    sessionId: row.id,
    turnNumber: row.turn_number as number,
    topicTitle: row.topic_title as string,
    topicWeight: row.topic_weight as string,
    questionText: row.question_text as string,
    isFollowUp: row.is_follow_up as boolean,
    deliveryTone: row.delivery_tone as string,
    decisionNote: row.decision_note,
    createdAt: toTimestamp(row.turn_created_at),
  };
}

function toAnswerRow(row: RawAnswer): AnswerRow {
  return {
    id: row.id,
    sessionId: row.session_id,
    turnId: row.turn_id,
    userId: row.user_id,
    answerText: row.answer_text,
    charCount: row.char_count,
    inputMode: row.input_mode,
    idempotencyKey: row.idempotency_key,
    createdAt: toTimestamp(row.created_at),
    updatedAt: toTimestamp(row.updated_at),
  };
}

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
  if (!isValidSessionId(sessionId)) return null;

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
  // Tiga query berurutan (giliran, jawaban, evaluasi) digabung jadi satu
  // lewat LEFT JOIN (EXEC-016).
  const rows = await sql.unsafe<RawGraphRow[]>(SQL_INTERVIEW_GRAPH, [sessionId]);

  return rows.map((row) => {
    const turn: TurnRow = {
      id: row.turn_id,
      sessionId: row.turn_session_id,
      turnNumber: row.turn_number,
      topicTitle: row.topic_title,
      topicWeight: row.topic_weight,
      questionText: row.question_text,
      isFollowUp: row.is_follow_up,
      deliveryTone: row.delivery_tone,
      decisionNote: row.decision_note,
      createdAt: toTimestamp(row.turn_created_at),
    };

    const answer: AnswerRow | null = row.answer_id
      ? {
          id: row.answer_id,
          sessionId: row.answer_session_id as string,
          turnId: row.answer_turn_id as string,
          userId: row.answer_user_id as string,
          answerText: row.answer_text as string,
          charCount: row.char_count as number,
          inputMode: row.input_mode as string,
          idempotencyKey: row.idempotency_key as string,
          createdAt: toTimestamp(row.answer_created_at),
          updatedAt: toTimestamp(row.answer_updated_at),
        }
      : null;

    const evaluationStatus = (
      answer ? (row.evaluation_status ?? "pending") : "pending"
    ) as EvaluationStatus;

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

  return toInterviewState(session, items);
}

/** Bentuk state wawancara dari sesi + grafik giliran yang sudah dimuat. */
export function toInterviewState(
  session: SessionRow,
  items: TurnWithAnswer[],
): InterviewStateDTO {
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

/* ------------------------------------------------------------------ *
 * Loader gabungan untuk jalur "kirim jawaban"                          *
 * ------------------------------------------------------------------ */

/**
 * Sesi milik pengguna + giliran tertentu, dalam SATU query.
 *
 * Menggantikan dua query berurutan (`getOwnedSession` lalu `findTurn`).
 * Mengembalikan `null` kalau sesi tidak ada atau bukan milik pengguna
 * (sumber daya orang lain = 404, bukan 403).
 */
export async function loadOwnedSessionWithTurn(
  sessionId: string,
  userId: string,
  turnNumber: number,
): Promise<{ session: SessionRow; turn: TurnRow | null } | null> {
  if (!isValidSessionId(sessionId)) return null;

  const rows = await sql.unsafe<RawSessionTurn[]>(SQL_SESSION_TURN, [
    sessionId,
    turnNumber,
    userId,
  ]);

  const row = rows[0];
  if (!row) return null;

  return { session: toSessionRow(row), turn: toTurnRow(row) };
}

/**
 * Jawaban yang sudah ada: sama `idempotencyKey` (retry) atau untuk giliran
 * yang sama (double-click). Satu query untuk keduanya.
 */
export async function loadExistingAnswers(
  userId: string,
  sessionId: string,
  turnNumber: number,
  idempotencyKey: string,
): Promise<{ byKey: AnswerRow | null; byTurn: AnswerRow | null }> {
  const rows = await sql.unsafe<RawAnswer[]>(SQL_EXISTING_ANSWERS, [
    userId,
    idempotencyKey,
    sessionId,
    turnNumber,
  ]);

  let byKey: AnswerRow | null = null;
  let byTurn: AnswerRow | null = null;

  for (const row of rows) {
    const answer = toAnswerRow(row);
    if (row.by_key) {
      byKey ??= answer;
    } else {
      byTurn ??= answer;
    }
  }

  return { byKey, byTurn };
}

export type InsertAnswerResult = {
  /** Baris jawaban yang tersimpan; `null` bila statement konflik. */
  answer: AnswerRow | null;
  /** true bila baris benar-benar dibuat oleh statement ini. */
  inserted: boolean;
};

/**
 * Simpan jawaban + sentuh sesi dalam SATU round-trip.
 *
 * Menggantikan dua query berurutan (insert jawaban, lalu update sesi).
 */
export async function insertAnswerAndTouchSession(params: {
  sessionId: string;
  turnId: string;
  userId: string;
  answerText: string;
  inputMode: string;
  idempotencyKey: string;
}): Promise<InsertAnswerResult> {
  const rows = await sql.unsafe<RawAnswer[]>(SQL_INSERT_ANSWER, [
    crypto.randomUUID(),
    params.sessionId,
    params.turnId,
    params.userId,
    params.answerText,
    params.answerText.length,
    params.inputMode,
    params.idempotencyKey,
  ]);

  const row = rows[0];
  if (!row) return { answer: null, inserted: false };

  return { answer: toAnswerRow(row), inserted: true };
}

/**
 * Lazy check `abandoned` + touch `last_activity_at` + baca sesi dalam SATU
 * query.
 *
 * Dipakai `GET /api/sessions/[id]/state` yang dipanggil FE tiap 1-2 detik
 * saat menunggu giliran berikutnya (EXEC-016).
 */
export async function maintainOwnedSession(
  sessionId: string,
  userId: string,
): Promise<SessionRow | null> {
  if (!isValidSessionId(sessionId)) return null;

  const rows = await sql.unsafe<RawSessionTurn[]>(SQL_MAINTAIN_SESSION, [
    sessionId,
    userId,
  ]);

  const row = rows[0];
  if (!row) return null;

  return toSessionRow(row);
}
