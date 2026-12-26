import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { buildCareerSuggestions } from "@/lib/career/suggestions";
import { db } from "@/lib/db";
import { careerSuggestions, profiles } from "@/lib/db/schema";
import { careerSuggestionsRequestSchema } from "@/lib/domain/career";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import { assertRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Mengambil saran yang sudah disimpan untuk profil aktif pengguna.
 * Tidak ada panggilan LLM pada jalur ini.
 */
export async function GET() {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });
    const profileRows = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(eq(profiles.userId, user.id))
      .limit(1);
    const profile = profileRows[0];

    if (!profile) return ok(null, { requestId });

    const rows = await db
      .select({ result: careerSuggestions.result })
      .from(careerSuggestions)
      .where(
        and(
          eq(careerSuggestions.profileId, profile.id),
          eq(careerSuggestions.userId, user.id),
        ),
      )
      .limit(1);

    return ok(rows[0]?.result ?? null, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}

/** Batas 10 permintaan per 10 menit per pengguna (BR-CAR-002). */
const RATE_LIMIT = { limit: 10, windowMs: 10 * 60 * 1000 } as const;

/**
 * API-CAR-001 - saran arah karier dari isi profil.
 *
 * Hasil **perkiraan**, bukan tes bakat: disclaimer selalu ikut dan
 * `matchedFacts` hanya boleh berisi fakta yang benar-benar ada di profil
 * (dicek di kode, bukan dipercaya begitu saja dari model).
 */
export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });

    await assertRateLimit({
      key: `career:suggestions:user:${user.id}`,
      ...RATE_LIMIT,
    });

    const body = await parseJsonBody(request, careerSuggestionsRequestSchema);

    const profileRows = await db
      .select({
        id: profiles.id,
        headline: profiles.headline,
        summary: profiles.summary,
        skills: profiles.skills,
        experiences: profiles.experiences,
        education: profiles.education,
        languages: profiles.languages,
        defaultTargetLang: profiles.defaultTargetLang,
      })
      .from(profiles)
      .where(and(eq(profiles.id, body.profileId), eq(profiles.userId, user.id)))
      .limit(1);

    const profile = profileRows[0];

    if (!profile) {
      return fail("NOT_FOUND", "Profil karier tidak ditemukan.", { requestId });
    }

    const preferredLang = body.preferredLang ?? (profile.defaultTargetLang as
      | "en-US"
      | "de-DE"
      | "ja-JP");

    const suggestions = await buildCareerSuggestions({
      userId: user.id,
      profile: {
        headline: profile.headline,
        summary: profile.summary,
        skills: profile.skills ?? [],
        experiences: profile.experiences ?? [],
        education: profile.education ?? [],
        languages: profile.languages ?? [],
      },
      preferredLang,
    });

    await db
      .insert(careerSuggestions)
      .values({
        userId: user.id,
        profileId: profile.id,
        result: suggestions,
      })
      .onConflictDoUpdate({
        target: careerSuggestions.profileId,
        set: {
          result: suggestions,
          updatedAt: new Date(),
        },
      });

    return ok(suggestions, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
