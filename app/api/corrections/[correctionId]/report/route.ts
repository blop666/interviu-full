import { and, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { answers, corrections } from "@/lib/db/schema";
import { fail, handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import { z } from "zod";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const reportCorrectionSchema = z.object({
  reason: z.string().trim().max(300).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ correctionId: string }> },
) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const { correctionId } = await context.params;
    const body = await parseJsonBody(request, reportCorrectionSchema);

    const rows = await db
      .select({
        id: corrections.id,
        status: corrections.status,
      })
      .from(corrections)
      .innerJoin(answers, eq(answers.id, corrections.answerId))
      .where(
        and(eq(corrections.id, correctionId), eq(answers.userId, user.id)),
      )
      .limit(1);

    const correction = rows[0];
    if (!correction) {
      return fail("NOT_FOUND", "Koreksi tidak ditemukan.", { requestId });
    }

    if (correction.status === "dropped") {
      return fail("NOT_FOUND", "Koreksi tidak ditemukan.", { requestId });
    }

    await db
      .update(corrections)
      .set({
        status: "reported",
        reportReason: body.reason ?? null,
        updatedAt: new Date(),
      })
      .where(eq(corrections.id, correctionId));

    return ok(
      { id: correctionId, status: "reported" as const },
      { requestId },
    );
  } catch (error) {
    return handleError(error, requestId);
  }
}
