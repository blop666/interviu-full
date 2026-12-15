import { requireAuth } from "@/lib/auth/session";
import { handleError, newRequestId, ok } from "@/lib/http";
import { buildReport } from "@/lib/report/builder";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(
  _request: Request,
  context: { params: Promise<{ sessionId: string }> },
) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const { sessionId } = await context.params;

    const report = await buildReport({ sessionId, userId: user.id });

    return ok(report, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
