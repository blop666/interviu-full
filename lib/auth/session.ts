import { createHash, randomBytes } from "node:crypto";
import { desc, eq, lt } from "drizzle-orm";
import { cookies } from "next/headers";

import { db, sql } from "@/lib/db";
import { authSessions, consents, type UserRole } from "@/lib/db/schema";
import { toTimestamp } from "@/lib/db/timestamp";
import { env } from "@/lib/env";
import { HttpError } from "@/lib/http";
import type { AuthUser } from "@/types/auth";

export const SESSION_COOKIE_NAME = "interviu_session";

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(
  userId: string,
): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(
    Date.now() + env.AUTH_SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );

  await db
    .insert(authSessions)
    .values({ userId, tokenHash: hashSessionToken(token), expiresAt });

  return { token, expiresAt };
}

export async function setSessionCookie(
  token: string,
  expiresAt: Date,
): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function hasConsent(userId: string): Promise<boolean> {
  const rows = await db
    .select({ status: consents.status })
    .from(consents)
    .where(eq(consents.userId, userId))
    .orderBy(desc(consents.createdAt))
    .limit(1);

  return rows[0]?.status === "granted";
}

/**
 * User sesi + status persetujuan dalam SATU query.
 *
 * Sebelumnya dua query berurutan (join auth_sessions+users, lalu
 * `hasConsent`). Setiap round-trip tambahan ke Supabase Pooler mahal,
 * jadi keduanya digabung jadi satu statement (EXEC-016).
 */
const SQL_SESSION_USER = `
  select
    u.id, u.name, u.email, u.role, s.expires_at,
    (select c.status from consents c where c.user_id = u.id order by c.created_at desc limit 1) as consent_status
  from auth_sessions s
  join users u on u.id = s.user_id
  where s.token_hash = $1
  limit 1
`;

type RawSessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  expires_at: Date | string;
  consent_status: string | null;
};

export async function getSessionUser(): Promise<AuthUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = hashSessionToken(token);
  const rows = await sql.unsafe<RawSessionUser[]>(SQL_SESSION_USER, [tokenHash]);

  const row = rows[0];
  if (!row) return null;

  if (toTimestamp(row.expires_at).getTime() <= Date.now()) {
    await db.delete(authSessions).where(eq(authSessions.tokenHash, tokenHash));
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role as UserRole,
    consentGranted: row.consent_status === "granted",
  };
}

export type RequireAuthOptions = {
  roles?: UserRole[];
  requireConsent?: boolean;
};

/**
 * Guard seluruh Route Handler terlindungi.
 * Urutan: sesi -> role -> persetujuan (00_CODEBASE.md §5).
 */
export async function requireAuth(
  options: RequireAuthOptions = {},
): Promise<AuthUser> {
  const user = await getSessionUser();

  if (!user) {
    throw new HttpError("UNAUTHENTICATED", "Kamu harus masuk terlebih dahulu.");
  }

  if (options.roles && !options.roles.includes(user.role)) {
    throw new HttpError(
      "FORBIDDEN",
      "Akses ini tidak diizinkan untuk peranmu.",
    );
  }

  if (options.requireConsent && !user.consentGranted) {
    throw new HttpError(
      "CONSENT_REQUIRED",
      "Kamu harus menyetujui kebijakan privasi dan penggunaan AI terlebih dahulu.",
    );
  }

  return user;
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    await db
      .delete(authSessions)
      .where(eq(authSessions.tokenHash, hashSessionToken(token)));
  }

  await clearSessionCookie();
}

/** Hapus sesi kedaluwarsa. Dipanggil saat login agar tabel tidak menumpuk. */
export async function purgeExpiredSessions(): Promise<void> {
  try {
    await db.delete(authSessions).where(lt(authSessions.expiresAt, new Date()));
  } catch (error) {
    console.error("[interviu] gagal membersihkan sesi kedaluwarsa", {
      reason: error instanceof Error ? error.message : "unknown",
    });
  }
}

export async function recordConsent(
  userId: string,
  version: string,
): Promise<{ version: string; grantedAt: Date }> {
  const grantedAt = new Date();
  await db.insert(consents).values({
    userId,
    version,
    status: "granted",
    grantedAt,
  });
  return { version, grantedAt };
}

export async function revokeConsent(userId: string): Promise<void> {
  // K-9: baris consent terakhir DIPERBARUI, bukan disisipkan baris baru.
  //
  // `hasConsent()` membaca baris terbaru. Menyisipkan baris baru bisa
  // menyisakan dua baris dengan `created_at` identik sehingga status jadi
  // ambigu. Memperbarui satu baris membuat pencabutan deterministik.
  //
  // `version` **dipertahankan** supaya pengguna masih bisa melihat versi
  // kebijakan yang pernah ia setujui.
  const latest = await db
    .select({ id: consents.id })
    .from(consents)
    .where(eq(consents.userId, userId))
    .orderBy(desc(consents.createdAt))
    .limit(1);

  const row = latest[0];

  if (!row) {
    await db.insert(consents).values({
      userId,
      version: "revoked",
      status: "revoked",
      revokedAt: new Date(),
    });
    return;
  }

  await db
    .update(consents)
    .set({ status: "revoked", revokedAt: new Date(), updatedAt: new Date() })
    .where(eq(consents.id, row.id));
}
