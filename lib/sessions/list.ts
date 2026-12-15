import { and, desc, eq, inArray, lt, or } from "drizzle-orm";

import { db } from "@/lib/db";
import { reports, sessions } from "@/lib/db/schema";
import { decodeCursor, encodeCursor } from "@/lib/domain/pagination";
import type { CursorPage } from "@/types/api";
import type { SessionListItemDTO } from "@/types/home";
import type {
  InterviewLevel,
  SessionMode,
  SessionStatus,
  TargetLang,
} from "@/types/plan";

export type SessionListQuery = {
  cursor?: string | null;
  limit: number;
  targetLang?: TargetLang | null;
  status?: SessionStatus | null;
};

/**
 * API-HOME-002 - daftar riwayat sesi dengan cursor pagination.
 *
 * Cursor berbasis `(created_at, id)` (BR-HOME-002). Query hanya memilih
 * kolom yang dipakai - `plan_json` dan `decision_trace_json` tidak pernah
 * ikut terbawa.
 */
export async function listSessions(
  userId: string,
  query: SessionListQuery,
): Promise<CursorPage<SessionListItemDTO>> {
  const filters = [eq(sessions.userId, userId)];

  if (query.targetLang) {
    filters.push(eq(sessions.targetLang, query.targetLang));
  }

  if (query.status) {
    filters.push(eq(sessions.status, query.status));
  }

  if (query.cursor) {
    const cursor = decodeCursor(query.cursor);
    filters.push(
      or(
        lt(sessions.createdAt, cursor.createdAt),
        and(
          eq(sessions.createdAt, cursor.createdAt),
          lt(sessions.id, cursor.id),
        ),
      )!,
    );
  }

  const rows = await db
    .select({
      id: sessions.id,
      targetLang: sessions.targetLang,
      level: sessions.level,
      mode: sessions.mode,
      status: sessions.status,
      currentTurn: sessions.currentTurn,
      createdAt: sessions.createdAt,
    })
    .from(sessions)
    .where(and(...filters))
    .orderBy(desc(sessions.createdAt), desc(sessions.id))
    .limit(query.limit + 1);

  const hasMore = rows.length > query.limit;
  const page = hasMore ? rows.slice(0, query.limit) : rows;

  const sessionIds = page.map((row) => row.id);
  const scoreRows =
    sessionIds.length === 0
      ? []
      : await db
          .select({
            sessionId: reports.sessionId,
            contentScore: reports.contentScore,
            languageScore: reports.languageScore,
          })
          .from(reports)
          .where(inArray(reports.sessionId, sessionIds));

  const scoreBySession = new Map(
    scoreRows.map((row) => [row.sessionId, row] as const),
  );

  const items: SessionListItemDTO[] = page.map((row) => ({
    id: row.id,
    targetLang: row.targetLang as TargetLang,
    level: row.level as InterviewLevel,
    mode: row.mode as SessionMode,
    status: row.status as SessionStatus,
    currentTurn: row.currentTurn,
    contentScore: scoreBySession.get(row.id)?.contentScore ?? null,
    languageScore: scoreBySession.get(row.id)?.languageScore ?? null,
    createdAt: row.createdAt.toISOString(),
  }));

  const last = page[page.length - 1];
  const nextCursor =
    hasMore && last ? encodeCursor(last.createdAt, last.id) : null;

  return { items, nextCursor };
}
