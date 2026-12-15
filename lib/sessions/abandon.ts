import { and, eq, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { sessions } from "@/lib/db/schema";

/** Ambang idle sebelum sesi `in_progress` ditandai `abandoned` (BR-INT-005). */
export const ABANDON_IDLE_MINUTES = 120;

export const ABANDON_IDLE_MS = ABANDON_IDLE_MINUTES * 60 * 1000;

function idleCutoffIso(now: Date = new Date()): string {
  return new Date(now.getTime() - ABANDON_IDLE_MS).toISOString();
}

/**
 * Tandai sesi `in_progress` yang idle lebih dari 2 jam sebagai `abandoned`.
 *
 * Mekanisme LAZY CHECK, bukan cron (TS-10): dipanggil sebelum query daftar
 * sesi dan saat membaca state satu sesi. Update bersifat idempotent.
 */
export async function markAbandonedSessions(userId: string): Promise<number> {
  const cutoff = idleCutoffIso();

  const updated = await db
    .update(sessions)
    .set({ status: "abandoned", updatedAt: new Date() })
    .where(
      and(
        eq(sessions.userId, userId),
        eq(sessions.status, "in_progress"),
        sql`${sessions.lastActivityAt} < ${cutoff}::timestamptz`,
      ),
    )
    .returning({ id: sessions.id });

  return updated.length;
}

/** Lazy check untuk satu sesi saja (dipakai oleh `GET .../state`). */
export async function markAbandonedSession(
  sessionId: string,
  userId: string,
): Promise<boolean> {
  const cutoff = idleCutoffIso();

  const updated = await db
    .update(sessions)
    .set({ status: "abandoned", updatedAt: new Date() })
    .where(
      and(
        eq(sessions.id, sessionId),
        eq(sessions.userId, userId),
        eq(sessions.status, "in_progress"),
        sql`${sessions.lastActivityAt} < ${cutoff}::timestamptz`,
      ),
    )
    .returning({ id: sessions.id });

  return updated.length > 0;
}
