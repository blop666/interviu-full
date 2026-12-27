import { eq } from "drizzle-orm";

import { recordAuditEvent } from "@/lib/audit/logger";
import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import {
  documents,
  jobPostings,
  languageNotes,
  profiles,
  sessions,
  usageCounters,
} from "@/lib/db/schema";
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

    // Urutan penghapusan mengikuti dependensi FK (dari anak ke induk).
    // Sesi dihapus lebih dulu karena turns/answers/evaluations/reports
    // Depends on sessions dengan ON DELETE CASCADE.
    await db.delete(sessions).where(eq(sessions.userId, user.id));
    await db.delete(languageNotes).where(eq(languageNotes.userId, user.id));
    await db.delete(jobPostings).where(eq(jobPostings.userId, user.id));
    await db
      .delete(profiles)
      .where(eq(profiles.userId, user.id));
    await db.delete(documents).where(eq(documents.userId, user.id));
    // Reset juga mengembalikan seluruh kuota sandbox ke kondisi awal.
    await db.delete(usageCounters).where(eq(usageCounters.userId, user.id));

    await recordAuditEvent({
      actorId: user.id,
      action: "demo.reset",
      resourceType: "user",
      resourceId: user.id,
      metadata: {
        seededSessionsCount: 0,
        usageCountersReset: true,
      },
    });

    const response: DemoResetResponse = {
      reset: true,
      seededSessionsCount: 0,
    };

    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
