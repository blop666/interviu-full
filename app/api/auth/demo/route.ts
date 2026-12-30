import { eq } from "drizzle-orm";

import { recordAuditEvent } from "@/lib/audit/logger";
import {
  burnPasswordVerification,
  verifyPassword,
} from "@/lib/auth/password";
import {
  createSession,
  purgeExpiredSessions,
  setSessionCookie,
} from "@/lib/auth/session";
import { db } from "@/lib/db";
import { users, type UserRole } from "@/lib/db/schema";
import { demoLoginSchema } from "@/lib/domain/auth";
import { env } from "@/lib/env";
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

const DEMO_WINDOW_MS = 15 * 60 * 1000;
const DEMO_LIMIT = 5;

export async function POST(request: Request) {
  const requestId = newRequestId();

  try {
    if (!env.DEMO_JUDGE_ENABLED) {
      return fail(
        "FORBIDDEN",
        "Mode demo juri sedang dinonaktifkan.",
        { requestId },
      );
    }

    const body = await parseJsonBody(request, demoLoginSchema);

    await assertRateLimit({
      key: `auth:demo:ip:${getClientIp(request)}`,
      limit: DEMO_LIMIT,
      windowMs: DEMO_WINDOW_MS,
    });

    const email = env.DEMO_JUDGE_EMAIL ?? "demo@interviu.local";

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

    const demoUser = rows[0];
    if (!demoUser) {
      return fail(
        "NOT_FOUND",
        "Akun demo juri belum disiapkan di database.",
        { requestId },
      );
    }

    if (!demoUser.passwordHash) {
      await burnPasswordVerification(body.password);
      return fail(
        "NOT_FOUND",
        "Akun demo juri belum disiapkan di database.",
        { requestId },
      );
    }

    const valid = await verifyPassword(body.password, demoUser.passwordHash);
    if (!valid) {
      await recordAuditEvent({
        action: "auth.demo_login_failed",
        resourceType: "user",
        resourceId: demoUser.id,
        metadata: { reason: "bad_password" },
      });
      return fail("UNAUTHENTICATED", "Kata sandi demo salah.", { requestId });
    }

    await purgeExpiredSessions();
    const session = await createSession(demoUser.id);
    await setSessionCookie(session.token, session.expiresAt);

    await recordAuditEvent({
      actorId: demoUser.id,
      action: "auth.demo_login",
      resourceType: "user",
      resourceId: demoUser.id,
      metadata: {},
    });

    const response: AuthUserResponse = {
      user: {
        id: demoUser.id,
        name: demoUser.name,
        email: demoUser.email,
        role: demoUser.role as UserRole,
        consentGranted: true,
      },
    };

    return ok(response, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
