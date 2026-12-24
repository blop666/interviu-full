import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { documents, profiles } from "@/lib/db/schema";
import {
  extractProfileSchema,
  normalizeProfile,
  profileExtractionSchema,
} from "@/lib/domain/profile";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import {
  buildExtractProfileUser,
  EXTRACT_PROFILE_SYSTEM,
} from "@/lib/prompts/extract-profile";
import { runStructuredJson } from "@/lib/providers/llm/gateway";
import type { ProfileDTO } from "@/types/profile";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
/**
 * 120 detik (batas Hobby Vercel = 300 detik).
 *
 * Ekstraksi profil memanggil LLM. Jalur terukur 5-33 detik di produksi;
 * dengan budget dua percobaan, kasus terburuk memerlukan waktu hampir
 * penuh `LLM_TOTAL_TIMEOUT_MS`.
 */
export const maxDuration = 120;

export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });
    const body = await parseJsonBody(request, extractProfileSchema);

    const rows = await db
      .select({
        id: documents.id,
        extractedText: documents.extractedText,
      })
      .from(documents)
      .where(and(eq(documents.id, body.documentId), eq(documents.userId, user.id)))
      .limit(1);

    const document = rows[0];
    if (!document) {
      return fail("NOT_FOUND", "Dokumen tidak ditemukan.", { requestId });
    }

    const analysis = await runStructuredJson({
      component: "extract-profile",
      system: EXTRACT_PROFILE_SYSTEM,
      user: buildExtractProfileUser(document.extractedText),
      schema: profileExtractionSchema,
      userId: user.id,
      // Hasil yang bentuknya benar tetapi isinya kosong berarti model gagal
      // membaca CV. Gateway harus mencoba model fallback, bukan menyimpan
      // profil kosong.
      isMeaningful: (data) =>
        data.skills.length > 0 ||
        data.experiences.length > 0 ||
        data.education.length > 0 ||
        data.languages.length > 0 ||
        Boolean(data.headline) ||
        Boolean(data.summary),
    });

    const existing = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(eq(profiles.userId, user.id))
      .limit(1);

    const current = existing[0];

    const values = {
      ...normalizeProfile(analysis),
    };

    const row = current
      ? (
          await db
            .update(profiles)
            .set({
              ...values,
              sourceDocumentId: document.id,
              isConfirmed: false,
              updatedAt: new Date(),
            })
            .where(eq(profiles.id, current.id))
            .returning()
        )[0]
      : (
          await db
            .insert(profiles)
            .values({
              userId: user.id,
              sourceDocumentId: document.id,
              ...values,
              isConfirmed: false,
            })
            .returning()
        )[0];

    if (!row) {
      throw new Error("Gagal menyimpan profil.");
    }

    const dto: ProfileDTO = {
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

    return ok(dto, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
