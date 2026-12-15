import { and, desc, eq, inArray, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { languageNotes, reports, sessions } from "@/lib/db/schema";
import { getUsageSummary } from "@/lib/quota/usage";
import type {
  HomeActiveSessionDTO,
  HomeScoreTrendItemDTO,
  HomeSummaryDTO,
} from "@/types/home";
import type {
  SessionMode,
  SessionStatus,
  TargetLang,
} from "@/types/plan";

/** Jumlah titik tren yang dikembalikan (BR-HOME-003). */
export const SCORE_TREND_LIMIT = 10;

async function getActiveSession(
  userId: string,
): Promise<HomeActiveSessionDTO | null> {
  const rows = await db
    .select({
      id: sessions.id,
      status: sessions.status,
      targetLang: sessions.targetLang,
      mode: sessions.mode,
      currentTurn: sessions.currentTurn,
      updatedAt: sessions.updatedAt,
    })
    .from(sessions)
    .where(and(eq(sessions.userId, userId), eq(sessions.status, "in_progress")))
    .orderBy(desc(sessions.lastActivityAt))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  return {
    id: row.id,
    status: row.status as SessionStatus,
    targetLang: row.targetLang as TargetLang,
    mode: row.mode as SessionMode,
    currentTurn: row.currentTurn,
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function getScoreTrend(
  userId: string,
): Promise<HomeScoreTrendItemDTO[]> {
  const rows = await db
    .select({
      sessionId: reports.sessionId,
      date: reports.createdAt,
      contentScore: reports.contentScore,
      languageScore: reports.languageScore,
      targetLang: sessions.targetLang,
    })
    .from(reports)
    .innerJoin(sessions, eq(sessions.id, reports.sessionId))
    .where(
      and(
        eq(reports.userId, userId),
        inArray(sessions.status, ["completed", "partial"]),
      ),
    )
    .orderBy(desc(reports.createdAt))
    .limit(SCORE_TREND_LIMIT);

  // FE menggambar garis tren dari kiri ke kanan -> urut kronologis.
  return rows
    .map((row) => ({
      sessionId: row.sessionId,
      date: row.date.toISOString(),
      targetLang: row.targetLang as TargetLang,
      contentScore: row.contentScore,
      languageScore: row.languageScore,
    }))
    .reverse();
}

async function countActiveNotes(userId: string): Promise<number> {
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(languageNotes)
    .where(
      and(eq(languageNotes.userId, userId), eq(languageNotes.isActive, true)),
    );

  return rows[0]?.count ?? 0;
}

/**
 * API-HOME-001 - ringkasan beranda.
 *
 * Empat query ringan berjalan paralel; tidak ada `select *` pada kolom
 * JSONB besar. Semua query di-scope `user_id`.
 */
export async function buildHomeSummary(userId: string): Promise<HomeSummaryDTO> {
  const [activeSession, scoreTrend, topLanguageNotesCount, usage] =
    await Promise.all([
      getActiveSession(userId),
      getScoreTrend(userId),
      countActiveNotes(userId),
      getUsageSummary(userId),
    ]);

  return {
    activeSession,
    scoreTrend,
    topLanguageNotesCount,
    quota: {
      dateWib: usage.dateWib,
      sessionsUsed: usage.sessionsUsed,
      sessionsLimit: usage.sessionsLimit,
      aiCallsUsed: usage.aiCallsUsed,
      aiCallsLimit: usage.aiCallsLimit,
      speechSecondsUsed: usage.speechSecondsUsed,
      speechSecondsLimit: usage.speechSecondsLimit,
    },
  };
}
