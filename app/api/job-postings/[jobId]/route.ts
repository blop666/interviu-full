import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { jobPostings } from "@/lib/db/schema";
import { uuidSchema } from "@/lib/domain/document";
import { fail, handleError, newRequestId, ok } from "@/lib/http";
import type { JobPostingDTO } from "@/types/job";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type RouteContext = { params: Promise<{ jobId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const { jobId } = await context.params;

    const parsedId = uuidSchema.safeParse(jobId);
    if (!parsedId.success) {
      return fail("NOT_FOUND", "Lowongan tidak ditemukan.", { requestId });
    }

    const rows = await db
      .select()
      .from(jobPostings)
      .where(and(eq(jobPostings.id, parsedId.data), eq(jobPostings.userId, user.id)))
      .limit(1);

    const row = rows[0];
    if (!row) {
      return fail("NOT_FOUND", "Lowongan tidak ditemukan.", { requestId });
    }

    const dto: JobPostingDTO = {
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

    return ok(dto, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
