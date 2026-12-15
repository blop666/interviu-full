import { recordAuditEvent } from "@/lib/audit/logger";
import { requireAuth } from "@/lib/auth/session";
import { handleError, newRequestId, ok } from "@/lib/http";
import { exportUserData } from "@/lib/privacy/export";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * API-SET-005 - ekspor seluruh data yang disimpan tentang pengguna.
 *
 * Portabilitas data: pengguna boleh mengambil salinan semua datanya.
 * Yang **tidak** ikut: `password_hash`, token sesi, kunci API, dan isi
 * `ai_runs` (hanya metadata).
 */
export async function GET() {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();

    const data = await exportUserData(user.id);

    await recordAuditEvent({
      actorId: user.id,
      action: "account.exported",
      resourceType: "user",
      resourceId: user.id,
      metadata: {
        documents: data.documents.length,
        sessions: data.sessions.length,
        answers: data.answers.length,
      },
    });

    return ok(data, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
