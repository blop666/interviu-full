import { recordAuditEvent } from "@/lib/audit/logger";
import { requireAuth, revokeConsent } from "@/lib/auth/session";
import { handleError, newRequestId, ok } from "@/lib/http";
import type { ConsentRevokeResponse } from "@/types/settings";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * API-SET-003 - cabut persetujuan penggunaan data & AI.
 *
 * Setelah endpoint ini dipanggil, seluruh endpoint yang membutuhkan
 * persetujuan (`requireConsent: true`) memblokir dengan
 * `403 CONSENT_REQUIRED`. Baris consent terakhir diperbarui, bukan
 * disisipkan baris baru (K-9).
 */
export async function POST() {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ roles: ["LEARNER"] });

    await revokeConsent(user.id);

    await recordAuditEvent({
      actorId: user.id,
      action: "consent.revoked",
      resourceType: "consent",
      resourceId: user.id,
      metadata: { scope: "ai_and_data_usage" },
    });

    const response: ConsentRevokeResponse = { status: "revoked" };
    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
