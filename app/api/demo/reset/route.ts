import { and, eq } from "drizzle-orm";

import { recordAuditEvent } from "@/lib/audit/logger";
import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import {
  documents,
  jobPostings,
  languageNotes,
  profiles,
  sessions,
} from "@/lib/db/schema";
import { getSampleSession } from "@/lib/demo/sample";
import { handleError, newRequestId, ok } from "@/lib/http";
import { assertRateLimit } from "@/lib/rate-limit";
import type { DemoResetResponse } from "@/types/demo";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const RESET_WINDOW_MS = 15 * 60 * 1000;
const RESET_LIMIT = 5;

/**
 * Reset sandbox akun demo juri (BR-DEMO-002).
 *
 * Hanya `DEMO_JUDGE` yang boleh memanggilnya. Data milik pengguna lain
 * TIDAK PERNAH tersentuh: semua query dibatasi `user_id = DEMO_JUDGE`.
 */
export async function POST() {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ roles: ["DEMO_JUDGE"] });

    await assertRateLimit({
      key: `demo:reset:user:${user.id}`,
      limit: RESET_LIMIT,
      windowMs: RESET_WINDOW_MS,
    });

    const sample = getSampleSession("en-US");

    // Urutan penghapusan mengikuti dependensi FK (dari anak ke induk).
    // Sesi dihapus lebih dulu karena turns/answers/evaluations/reports
    // Depends on sessions dengan ON DELETE CASCADE.
    await db.delete(sessions).where(eq(sessions.userId, user.id));
    await db.delete(languageNotes).where(eq(languageNotes.userId, user.id));
    await db.delete(jobPostings).where(eq(jobPostings.userId, user.id));
    await db
      .delete(profiles)
      .where(and(eq(profiles.userId, user.id)));
    await db.delete(documents).where(eq(documents.userId, user.id));

    // Seed satu sesi contoh siap pakai untuk demo juri.
    const insertedProfile = await db
      .insert(profiles)
      .values({
        userId: user.id,
        headline: sample.profile.headline,
        summary: sample.profile.summary,
        skills: sample.profile.skills,
        isConfirmed: true,
      })
      .returning({ id: profiles.id });

    const profileId = insertedProfile[0]?.id ?? null;

    const insertedJob = await db
      .insert(jobPostings)
      .values({
        userId: user.id,
        sourceType: "paste",
        rawText: sample.jobPosting.requirements.join("\n"),
        roleTitle: sample.jobPosting.roleTitle,
        companyName: sample.jobPosting.companyName,
        detectedLanguage: "en",
        requirements: sample.jobPosting.requirements,
        status: "fetched",
      })
      .returning({ id: jobPostings.id });

    const jobPostingId = insertedJob[0]?.id ?? null;

    const insertedSession = await db
      .insert(sessions)
      .values({
        userId: user.id,
        targetLang: sample.targetLang,
        level: "intermediate",
        mode: "practice",
        status: "completed",
        currentTurn: 6,
        profileId,
        jobPostingId,
        plan: {
          topics: sample.plan.topics.map((topic) => ({
            slot: topic.index,
            title: topic.title,
            weight: topic.weight,
            focus: topic.focus,
          })),
          matchSummary: {
            level: "intermediate",
            matchedSkills: sample.profile.skills,
            gaps: [],
            note: sample.plan.decisionTrace.rationaleId,
          },
          decisionTrace: {
            cvFactsUsed: sample.plan.decisionTrace.cvFactsUsed,
            jobRequirementsUsed: sample.plan.decisionTrace.jobRequirementsUsed,
            languageNotesApplied: [],
            rationaleId: sample.plan.decisionTrace.rationaleId,
          },
          targetLang: sample.targetLang,
          level: "intermediate",
          mode: "practice",
        },
      })
      .returning({ id: sessions.id });

    await recordAuditEvent({
      actorId: user.id,
      action: "demo.reset",
      resourceType: "user",
      resourceId: user.id,
      metadata: {
        seededSessionsCount: 1,
        sessionId: insertedSession[0]?.id ?? null,
      },
    });

    const response: DemoResetResponse = {
      reset: true,
      seededSessionsCount: 1,
    };

    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
