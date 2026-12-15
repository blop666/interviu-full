import { desc, eq } from "drizzle-orm";

import { requireAuth } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { consents, profiles, users } from "@/lib/db/schema";
import { updateAccountSchema } from "@/lib/domain/settings";
import { handleError, newRequestId, ok, parseJsonBody } from "@/lib/http";
import type {
  ConsentStatusValue,
  SettingsRole,
  UserSettingsDTO,
} from "@/types/settings";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const DEFAULT_TARGET_LANG = "en-US";
const DEFAULT_MODE = "practice";

/**
 * Susun `UserSettingsDTO` dari tabel `users`, `profiles`, dan `consents`.
 *
 * Preferensi default diambil dari profil (K-8). Kalau profil belum ada,
 * nilai bawaan dipakai supaya halaman pengaturan tidak pernah error.
 */
async function loadUserSettings(userId: string): Promise<UserSettingsDTO> {
  const userRows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      preferredUiLang: users.preferredUiLang,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const user = userRows[0];
  if (!user) {
    throw new Error("Pengguna tidak ditemukan.");
  }

  const profileRows = await db
    .select({
      defaultTargetLang: profiles.defaultTargetLang,
      defaultMode: profiles.defaultMode,
    })
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);

  const consentRows = await db
    .select({
      version: consents.version,
      status: consents.status,
      grantedAt: consents.grantedAt,
    })
    .from(consents)
    .where(eq(consents.userId, userId))
    .orderBy(desc(consents.createdAt))
    .limit(1);

  const profile = profileRows[0];
  const consent = consentRows[0];

  const preferredUiLang: UserSettingsDTO["preferredUiLang"] =
    user.preferredUiLang === "en" ? "en" : "id";

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as SettingsRole,
    preferredUiLang,
    defaultTargetLang: (profile?.defaultTargetLang ??
      DEFAULT_TARGET_LANG) as UserSettingsDTO["defaultTargetLang"],
    defaultMode: (profile?.defaultMode ??
      DEFAULT_MODE) as UserSettingsDTO["defaultMode"],
    consent: {
      status: (consent?.status ?? "pending") as ConsentStatusValue,
      version: consent?.version ?? "",
      grantedAt: consent?.grantedAt?.toISOString() ?? null,
    },
  };
}

/** API-SET-001 - ambil pengaturan akun & status persetujuan. */
export async function GET() {
  const requestId = newRequestId();

  try {
    const user = await requireAuth();
    const settings = await loadUserSettings(user.id);
    return ok(settings, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}

/** API-SET-002 - perbarui pengaturan akun. */
export async function PATCH(request: Request) {
  const requestId = newRequestId();

  try {
    const user = await requireAuth({ roles: ["LEARNER"] });
    const body = await parseJsonBody(request, updateAccountSchema);

    if (body.name !== undefined || body.preferredUiLang !== undefined) {
      await db
        .update(users)
        .set({
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(body.preferredUiLang !== undefined
            ? { preferredUiLang: body.preferredUiLang }
            : {}),
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id));
    }

    if (
      body.defaultTargetLang !== undefined ||
      body.defaultMode !== undefined
    ) {
      const existing = await db
        .select({ id: profiles.id })
        .from(profiles)
        .where(eq(profiles.userId, user.id))
        .limit(1);

      if (existing[0]) {
        await db
          .update(profiles)
          .set({
            ...(body.defaultTargetLang !== undefined
              ? { defaultTargetLang: body.defaultTargetLang }
              : {}),
            ...(body.defaultMode !== undefined
              ? { defaultMode: body.defaultMode }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(profiles.id, existing[0].id));
      } else {
        // Profil belum ada (pengguna belum mengunggah CV). Preferensi
        // default tetap disimpan tanpa memaksa pembuatan profil.
        await db.insert(profiles).values({
          userId: user.id,
          defaultTargetLang:
            body.defaultTargetLang ?? DEFAULT_TARGET_LANG,
          defaultMode: body.defaultMode ?? DEFAULT_MODE,
        });
      }
    }

    const settings = await loadUserSettings(user.id);
    return ok(settings, { requestId });
  } catch (error) {
    return handleError(error, requestId);
  }
}
