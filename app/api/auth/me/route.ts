import { getSessionUser } from "@/lib/auth/session";
import { fail, handleError, newRequestId, ok } from "@/lib/http";
import type { AuthUserResponse } from "@/types/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const requestId = newRequestId();

  try {
    const user = await getSessionUser();

    if (!user) {
      return fail("UNAUTHENTICATED", "Kamu harus masuk terlebih dahulu.", {
        requestId,
      });
    }

    const response: AuthUserResponse = { user };
    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
