import { z } from "zod";

import { requireAuth } from "@/lib/auth/session";
import { fail, handleError, newRequestId, ok, zodToHttpError } from "@/lib/http";
import { getUsageSummary } from "@/lib/quota/usage";
import { assertRateLimit } from "@/lib/rate-limit";
import type { UsageSummaryDTO } from "@/types/health";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const usageQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(30).default(7),
});

export async function GET(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();

    await assertRateLimit({
      key: `usage:user:${user.id}`,
      limit: 30,
      windowMs: 60_000,
    });

    const url = new URL(request.url);
    const parsed = usageQuerySchema.safeParse({
      days: url.searchParams.get("days") ?? undefined,
    });

    if (!parsed.success) {
      const httpError = zodToHttpError(parsed.error);
      return fail(httpError.code, httpError.message, {
        status: httpError.status,
        requestId,
        fieldErrors: httpError.fieldErrors,
      });
    }

    const summary: UsageSummaryDTO = await getUsageSummary(user.id);
    return ok(summary, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
