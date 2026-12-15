import { and, desc, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { jobPostings, profiles, sessions } from "@/lib/db/schema";
import { createSessionSchema } from "@/lib/domain/plan";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import { consumeSessionQuota } from "@/lib/quota/usage";
import { markAbandonedSessions } from "@/lib/sessions/abandon";
import { toSessionSummary } from "@/lib/sessions/service";
import type { SessionSummaryDTO } from "@/types/plan";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });
    const body = await parseJsonBody(request, createSessionSchema);

    const profileRows = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(and(eq(profiles.id, body.profileId), eq(profiles.userId, user.id)))
      .limit(1);

    if (!profileRows[0]) {
      return fail("NOT_FOUND", "Profil karier tidak ditemukan.", { requestId });
    }

    if (body.jobPostingId) {
      const jobRows = await db
        .select({ id: jobPostings.id })
        .from(jobPostings)
        .where(
          and(
            eq(jobPostings.id, body.jobPostingId),
            eq(jobPostings.userId, user.id),
          ),
        )
        .limit(1);

      if (!jobRows[0]) {
        return fail("NOT_FOUND", "Lowongan kerja tidak ditemukan.", { requestId });
      }
    }

    await consumeSessionQuota(user.id);

    const inserted = await db
      .insert(sessions)
      .values({
        userId: user.id,
        targetLang: body.targetLang,
        level: body.level,
        mode: body.mode,
        status: "draft",
        currentTurn: 0,
        profileId: body.profileId,
        jobPostingId: body.jobPostingId ?? null,
      })
      .returning();

    const row = inserted[0];
    if (!row) {
      throw new Error("Gagal membuat sesi.");
    }

    const dto: SessionSummaryDTO = toSessionSummary(row);

    return ok(dto, { status: 201, requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}

export async function GET(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const url = new URL(request.url);
    const limit = Math.min(
      50,
      Math.max(1, Number(url.searchParams.get("limit") ?? "20") || 20),
    );

    // Lazy check: sesi `in_progress` yang idle > 2 jam ditandai `abandoned`
    // SEBELUM query daftar (BR-INT-005).
    await markAbandonedSessions(user.id);

    const rows = await db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, user.id))
      .orderBy(desc(sessions.createdAt))
      .limit(limit);

    return ok(
      { items: rows.map(toSessionSummary), nextCursor: null },
      { requestId },
    );
  } catch (error) {
    return handleError(error, requestId);
  }
}
