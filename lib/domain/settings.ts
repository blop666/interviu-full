import { z } from "zod";

import { nameSchema } from "@/lib/domain/auth";

/** Teks konfirmasi hard delete - case-sensitive (VR-SET-002). */
export const DELETE_CONFIRMATION_TEXT = "HAPUS";

export const preferredUiLangSchema = z.enum(["id", "en"]);
export const settingsTargetLangSchema = z.enum(["en-US", "de-DE", "ja-JP"]);
export const settingsModeSchema = z.enum(["practice", "simulation"]);

/**
 * Body `PATCH /api/me/settings` (VR-SET-001).
 *
 * Semua field opsional, tapi minimal satu field harus dikirim - permintaan
 * kosong tidak pernah bermakna dan hanya membingungkan FE.
 */
export const updateAccountSchema = z
  .object({
    name: nameSchema.optional(),
    defaultTargetLang: settingsTargetLangSchema.optional(),
    defaultMode: settingsModeSchema.optional(),
    preferredUiLang: preferredUiLangSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    error: "Tidak ada pengaturan yang dikirim untuk diperbarui.",
  });

/**
 * Body `DELETE /api/me` (VR-SET-002).
 *
 * Wajib persis `"HAPUS"` supaya penghapusan tidak terjadi karena klik
 * tidak sengaja. Pesan error memakai Bahasa Indonesia.
 */
export const deleteAccountSchema = z.object({
  confirmationText: z
    .string()
    .refine((value) => value === DELETE_CONFIRMATION_TEXT, {
      error:
        "Ketik HAPUS dengan huruf kapital untuk mengonfirmasi penghapusan.",
    }),
});

export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
