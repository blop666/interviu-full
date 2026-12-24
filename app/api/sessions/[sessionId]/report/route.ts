import { requireAuth } from "@/lib/auth/session";
import { handleError, newRequestId, ok } from "@/lib/http";
import { buildReport } from "@/lib/report/builder";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
/**
 * 120 detik (batas Hobby Vercel = 300 detik).
 *
 * Ringkasan laporan memanggil LLM; jalur terukur 26 detik di dev dan bisa
 * naik mendekati batas lama 60 detik saat LLM lambat.
 */
export const maxDuration = 120;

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
