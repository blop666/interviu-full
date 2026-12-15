import { eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { normalizeProfile, updateProfileSchema } from "@/lib/domain/profile";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import type { ProfileDTO } from "@/types/profile";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type ProfileRow = typeof profiles.$inferSelect;

export function toProfileDto(row: ProfileRow): ProfileDTO {
  return {
    id: row.id,
    headline: row.headline,
    summary: row.summary,
    skills: row.skills ?? [],
    experiences: row.experiences ?? [],
    education: row.education ?? [],
    languages: row.languages ?? [],
    defaultTargetLang: row.defaultTargetLang as ProfileDTO["defaultTargetLang"],
    defaultMode: row.defaultMode as ProfileDTO["defaultMode"],
    isConfirmed: row.isConfirmed,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function GET() {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();

    const rows = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, user.id))
      .limit(1);

    const row = rows[0];
    return ok(row ? toProfileDto(row) : null, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}

export async function PATCH(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const body = await parseJsonBody(request, updateProfileSchema);

    const existing = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, user.id))
      .limit(1);

    const current = existing[0];

    if (!current) {
      return fail(
        "NOT_FOUND",
        "Profil belum ada. Ekstrak profil dari CV terlebih dahulu.",
        { requestId },
      );
    }

    const normalized =
      body.experiences !== undefined ||
      body.education !== undefined ||
      body.languages !== undefined
        ? normalizeProfile({
            experiences: body.experiences,
            education: body.education,
            languages: body.languages,
          })
        : null;

    const updated = await db
      .update(profiles)
      .set({
        ...(body.headline !== undefined ? { headline: body.headline } : {}),
        ...(body.summary !== undefined ? { summary: body.summary } : {}),
        ...(body.skills !== undefined
          ? { skills: normalizeProfile({ skills: body.skills }).skills }
          : {}),
        ...(body.experiences !== undefined
          ? { experiences: normalized?.experiences ?? [] }
          : {}),
        ...(body.education !== undefined
          ? { education: normalized?.education ?? [] }
          : {}),
        ...(body.languages !== undefined
          ? { languages: normalized?.languages ?? [] }
          : {}),
        ...(body.defaultTargetLang !== undefined
          ? { defaultTargetLang: body.defaultTargetLang }
          : {}),
        ...(body.defaultMode !== undefined
          ? { defaultMode: body.defaultMode }
          : {}),
        ...(body.isConfirmed !== undefined
          ? { isConfirmed: body.isConfirmed }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, current.id))
      .returning();

    const row = updated[0];
    if (!row) {
      throw new Error("Gagal memperbarui profil.");
    }

    return ok(toProfileDto(row), { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
