import { recordAuditEvent } from "@/lib/audit/logger";
import { recordConsent, requireAuth } from "@/lib/auth/session";
import { consentSchema } from "@/lib/domain/auth";
import { handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import type { ConsentResponse } from "@/types/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ roles: ["LEARNER"] });
    const body = await parseJsonBody(request, consentSchema);

    const { version, grantedAt } = await recordConsent(user.id, body.version);

    await recordAuditEvent({
      actorId: user.id,
      action: "consent.granted",
      resourceType: "consent",
      resourceId: user.id,
      metadata: { version },
    });

    const response: ConsentResponse = {
      consentGranted: true,
      version,
      grantedAt: grantedAt.toISOString(),
    };

    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
