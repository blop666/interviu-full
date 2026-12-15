import { and, desc, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { jobPostings, sessions } from "@/lib/db/schema";
import {
  createJobPostingSchema,
  JOB_TEXT_MAX,
  jobAnalysisSchema,
} from "@/lib/domain/job";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import { ANALYZE_JOB_SYSTEM, buildAnalyzeJobUser } from "@/lib/prompts/analyze-job";
import { runStructuredJson } from "@/lib/providers/llm/gateway";
import { assertNotBlockedByRobots } from "@/lib/security/robots";
import { safeFetchText } from "@/lib/security/ssrf";
import { assertRateLimit } from "@/lib/rate-limit";
import type { JobPostingDTO } from "@/types/job";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const JOB_WINDOW_MS = 10 * 60 * 1000;
const JOB_LIMIT = 10;

type JobRow = typeof jobPostings.$inferSelect;

export function toJobDto(row: JobRow): JobPostingDTO {
  return {
    id: row.id,
    sourceType: row.sourceType as JobPostingDTO["sourceType"],
    sourceUrl: row.sourceUrl,
    roleTitle: row.roleTitle,
    companyName: row.companyName,
    detectedLanguage:
      row.detectedLanguage as JobPostingDTO["detectedLanguage"],
    suggestedTargetLang:
      row.suggestedTargetLang as JobPostingDTO["suggestedTargetLang"],
    requirements: row.requirements ?? [],
    niceToHave: row.niceToHave ?? [],
    status: row.status as JobPostingDTO["status"],
    createdAt: row.createdAt.toISOString(),
  };
}

async function sessionBelongsToUser(
  sessionId: string,
  userId: string,
): Promise<boolean> {
  const rows = await db
    .select({ id: sessions.id })
    .from(sessions)
    .where(and(eq(sessions.id, sessionId), eq(sessions.userId, userId)))
    .limit(1);
  return rows.length > 0;
}

export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ requireConsent: true });
    const body = await parseJsonBody(request, createJobPostingSchema);

    await assertRateLimit({
      key: `job:analyze:user:${user.id}`,
      limit: JOB_LIMIT,
      windowMs: JOB_WINDOW_MS,
    });

    if (body.sessionId) {
      const owned = await sessionBelongsToUser(body.sessionId, user.id);
      if (!owned) {
        return fail("NOT_FOUND", "Sesi tidak ditemukan.", { requestId });
      }
    }

    let sourceType: "paste" | "url";
    let sourceUrl: string | null;
    let rawText: string;

    if (body.url) {
      sourceType = "url";
      sourceUrl = body.url;

      await assertNotBlockedByRobots(body.url);
      const fetched = await safeFetchText(body.url);
      rawText = fetched.text.slice(0, JOB_TEXT_MAX);

      if (rawText.trim().length < 30) {
        return fail(
          "JOB_FETCH_FAILED",
          "Halaman lowongan tidak berisi teks yang cukup untuk dianalisis. Silakan tempel teks lowongan secara manual.",
          { requestId },
        );
      }
    } else {
      sourceType = "paste";
      sourceUrl = null;
      rawText = (body.rawText ?? "").slice(0, JOB_TEXT_MAX);
    }

    const analysis = await runStructuredJson({
      component: "analyze-job",
      system: ANALYZE_JOB_SYSTEM,
      user: buildAnalyzeJobUser(rawText),
      schema: jobAnalysisSchema,
      userId: user.id,
      // Lowongan tanpa satu pun requirement berarti model gagal membaca
      // teks - hasilnya tidak berguna untuk latihan, jadi perlakukan
      // sebagai keluaran tidak valid.
      isMeaningful: (data) => data.requirements.length > 0,
    });

    const inserted = await db
      .insert(jobPostings)
      .values({
        userId: user.id,
        sessionId: body.sessionId ?? null,
        sourceType,
        sourceUrl,
        rawText,
        roleTitle: analysis.roleTitle,
        companyName: analysis.companyName,
        detectedLanguage: analysis.detectedLanguage,
        suggestedTargetLang: analysis.suggestedTargetLang,
        requirements: analysis.requirements,
        niceToHave: analysis.niceToHave,
        status: "fetched",
      })
      .returning();

    const row = inserted[0];
    if (!row) {
      throw new Error("Gagal menyimpan lowongan.");
    }

    return ok(toJobDto(row), { status: 201, requestId });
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

    const rows = await db
      .select()
      .from(jobPostings)
      .where(eq(jobPostings.userId, user.id))
      .orderBy(desc(jobPostings.createdAt))
      .limit(limit);

    return ok(
      { items: rows.map(toJobDto), nextCursor: null },
      { requestId },
    );
  } catch (error) {
    return handleError(error, requestId);
  }
}
