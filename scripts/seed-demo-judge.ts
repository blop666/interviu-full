/**
 * Seed akun juri demo (`DEMO_JUDGE`).
 *
 * Endpoint `POST /api/auth/demo` hanya bisa dipakai bila akun dengan
 * `DEMO_JUDGE_EMAIL` sudah ada di database dan `DEMO_JUDGE_ENABLED=true`.
 * Script ini menyiapkan akun tersebut secara idempotent - aman dijalankan
 * berulang kali sebelum demo.
 *
 * Pakai:
 *   npm run db:seed:demo
 *
 * Env:
 *   DEMO_JUDGE_EMAIL     (default demo@interviu.local)
 *   DEMO_JUDGE_PASSWORD  (default InterviU#Juri2026)
 */
import { config as loadEnvFile } from "dotenv";

loadEnvFile({ path: [".env.local", ".env"] });

const EMAIL = (process.env.DEMO_JUDGE_EMAIL ?? "demo@interviu.local")
  .trim()
  .toLowerCase();
const PASSWORD = process.env.DEMO_JUDGE_PASSWORD ?? "InterviU#Juri2026";
const CONSENT_VERSION = "2026-12-v1";

async function main(): Promise<void> {
  // Impor dinamis: `lib/env` memvalidasi environment saat modul dimuat,
  // jadi `.env.local` harus sudah dibaca lebih dulu.
  const { eq } = await import("drizzle-orm");
  const { hashPassword } = await import("@/lib/auth/password");
  const { recordConsent } = await import("@/lib/auth/session");
  const { db } = await import("@/lib/db");
  const { consents, users } = await import("@/lib/db/schema");

  const existing = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(eq(users.email, EMAIL))
    .limit(1);

  const passwordHash = await hashPassword(PASSWORD);

  let userId = existing[0]?.id ?? null;

  if (userId) {
    await db
      .update(users)
      .set({
        role: "DEMO_JUDGE",
        passwordHash,
        name: "Juri Demo InterviU",
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
    console.log(`[seed] akun juri diperbarui: ${EMAIL}`);
  } else {
    const inserted = await db
      .insert(users)
      .values({
        email: EMAIL,
        name: "Juri Demo InterviU",
        passwordHash,
        role: "DEMO_JUDGE",
      })
      .returning({ id: users.id });

    userId = inserted[0]?.id ?? null;
    console.log(`[seed] akun juri dibuat: ${EMAIL}`);
  }

  if (!userId) {
    throw new Error("Gagal membuat akun juri demo.");
  }

  const granted = await db
    .select({ id: consents.id })
    .from(consents)
    .where(eq(consents.userId, userId))
    .limit(1);

  if (granted.length === 0) {
    await recordConsent(userId, CONSENT_VERSION);
    console.log("[seed] persetujuan dicatat");
  } else {
    console.log("[seed] persetujuan sudah ada");
  }

  console.log(
    `[seed] siap. Aktifkan dengan DEMO_JUDGE_ENABLED=true, lalu POST /api/auth/demo`,
  );
}

await main();
