import { eq } from "drizzle-orm";

import { recordAuditEvent } from "@/lib/audit/logger";
import {
  burnPasswordVerification,
  verifyPassword,
} from "@/lib/auth/password";
import {
  createSession,
  hasConsent,
  purgeExpiredSessions,
  setSessionCookie,
} from "@/lib/auth/session";
import { db } from "@/lib/db";
import { users, type UserRole } from "@/lib/db/schema";
import { loginSchema } from "@/lib/domain/auth";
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

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_LIMIT = 10;
const GENERIC_LOGIN_ERROR = "Email atau kata sandi salah.";

export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    const body = await parseJsonBody(request, loginSchema);
    const email = body.email.trim().toLowerCase();

    await assertRateLimit({
      key: `auth:login:ip:${getClientIp(request)}`,
      limit: LOGIN_LIMIT,
      windowMs: LOGIN_WINDOW_MS,
    });
    await assertRateLimit({
      key: `auth:login:email:${email}`,
      limit: LOGIN_LIMIT,
      windowMs: LOGIN_WINDOW_MS,
    });

    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        passwordHash: users.passwordHash,
        role: users.role,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    const user = rows[0];

    if (!user?.passwordHash) {
      // Hash palsu agar waktu respons tidak membocorkan keberadaan akun.
      await burnPasswordVerification(body.password);
      await recordAuditEvent({
        action: "auth.login_failed",
        resourceType: "user",
        metadata: { email, reason: "unknown_account" },
      });
      return fail("UNAUTHENTICATED", GENERIC_LOGIN_ERROR, { requestId });
    }

    const valid = await verifyPassword(body.password, user.passwordHash);

    if (!valid) {
      await recordAuditEvent({
        action: "auth.login_failed",
        resourceType: "user",
        resourceId: user.id,
        metadata: { email, reason: "bad_password" },
      });
      return fail("UNAUTHENTICATED", GENERIC_LOGIN_ERROR, { requestId });
    }

    await purgeExpiredSessions();

    const session = await createSession(user.id);
    await setSessionCookie(session.token, session.expiresAt);

    await recordAuditEvent({
      actorId: user.id,
      action: "auth.login",
      resourceType: "user",
      resourceId: user.id,
      metadata: { email },
    });

    const consentGranted = await hasConsent(user.id);

    const response: AuthUserResponse = {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as UserRole,
        consentGranted,
      },
    };

    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
