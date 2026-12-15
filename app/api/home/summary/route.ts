import { requireAuth } from "@/lib/auth/session";
import { buildHomeSummary } from "@/lib/home/summary";
import { handleError, newRequestId, ok } from "@/lib/http";
import { markAbandonedSessions } from "@/lib/sessions/abandon";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * API-HOME-001 - ringkasan beranda.
 *
 * Sesi aktif, tren skor 10 sesi terakhir, jumlah catatan bahasa, dan
 * kuota harian WIB. Semua data di-scope `user_id`.
 */
export async function GET() {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();

    // Lazy check (BR-INT-005): sesi idle > 2 jam tidak boleh muncul
    // sebagai "Lanjutkan".
    await markAbandonedSessions(user.id);

    const summary = await buildHomeSummary(user.id);
    return ok(summary, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
