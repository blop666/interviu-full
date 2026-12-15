import { destroySession } from "@/lib/auth/session";
import { handleError, newRequestId, ok } from "@/lib/http";
import type { LogoutResponse } from "@/types/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST() {
  const requestId = newRequestId();

  try {
    await destroySession();

    const response: LogoutResponse = { loggedOut: true };
    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
