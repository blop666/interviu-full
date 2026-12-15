import { eq } from "drizzle-orm";

import { recordAuditEvent } from "@/lib/audit/logger";
import { hashPassword } from "@/lib/auth/password";
import { createSession, recordConsent, setSessionCookie } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { registerSchema } from "@/lib/domain/auth";
import {
  fail,
  getClientIp,
  handleError,
  newRequestId,
  ok,
  parseJsonBody,
} from "@/lib/http";
import { assertRateLimit } from "@/lib/rate-limit";
import type { AuthUserResponse } from "@/types/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const REGISTER_WINDOW_MS = 15 * 60 * 1000;
const REGISTER_LIMIT = 10;

export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const body = await parseJsonBody(request, registerSchema);

    await assertRateLimit({
      key: `auth:register:ip:${getClientIp(request)}`,
      limit: REGISTER_LIMIT,
      windowMs: REGISTER_WINDOW_MS,
    });

    const email = body.email.trim().toLowerCase();

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return fail("CONFLICT", "Email sudah terdaftar.", { requestId });
    }

    const passwordHash = await hashPassword(body.password);

    const inserted = await db
      .insert(users)
      .values({
        email,
        name: body.name.trim(),
        passwordHash,
        role: "LEARNER",
      })
      .returning({ id: users.id, name: users.name, email: users.email });

    const created = inserted[0];
    if (!created) {
      throw new Error("Gagal membuat pengguna.");
    }

    await recordConsent(created.id, body.consentVersion);

    const session = await createSession(created.id);
    await setSessionCookie(session.token, session.expiresAt);

    await recordAuditEvent({
      actorId: created.id,
      action: "auth.register",
      resourceType: "user",
      resourceId: created.id,
      metadata: { email },
    });
    await recordAuditEvent({
      actorId: created.id,
      action: "consent.granted",
      resourceType: "consent",
      resourceId: created.id,
      metadata: { version: body.consentVersion },
    });

    const response: AuthUserResponse = {
      user: {
        id: created.id,
        name: created.name,
        email: created.email,
        role: "LEARNER",
        consentGranted: true,
      },
    };

    return ok(response, { status: 201, requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
