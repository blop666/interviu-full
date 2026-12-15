import { eq } from "drizzle-orm";

import { recordAuditEvent } from "@/lib/audit/logger";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

/**
 * Tabel yang datanya hilang setelah hard delete (BR-SET-001).
 *
 * Dipakai juga oleh dokumentasi & gate untuk memverifikasi bahwa tidak
 * ada data yatim yang tertinggal.
 */
export const PURGED_TABLES = [
  "auth_sessions",
  "documents",
  "profiles",
  "job_postings",
  "sessions",
  "turns",
  "answers",
  "evaluations",
  "corrections",
  "pronunciation_results",
  "reports",
  "language_notes",
  "consents",
  "usage_counters",
] as const;

/** Tabel yang **tetap ada** karena hanya metadata anonim (BR-SET-001). */
export const ANONYMIZED_TABLES = ["ai_runs", "audit_events"] as const;

/**
 * API-SET-004 - hard delete akun beserta seluruh data pribadi.
 *
 * Cara kerja:
 * 1. catat `audit_events` (`account.deleted`) secara redacted - **tanpa**
 *    `user_id`, nama, atau email mentah;
 * 2. hapus baris `users` - seluruh tabel anak cascade lewat
 *    `ON DELETE CASCADE`;
 * 3. `ai_runs.user_id` dan `audit_events.actor_id` menjadi `NULL`
 *    (`ON DELETE SET NULL`) sehingga jejak operasional tetap ada tanpa
 *    terhubung ke orangnya.
 */
export async function purgeUserAccount(userId: string): Promise<void> {
  await recordAuditEvent({
    actorId: null,
    action: "account.deleted",
    resourceType: "user",
    resourceId: null,
    metadata: {
      scope: "all_user_data",
      purgedTables: PURGED_TABLES.length,
    },
  });

  await db.transaction(async (tx) => {
    await tx.delete(users).where(eq(users.id, userId));
  });
}
