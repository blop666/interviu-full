import { z } from "zod";

export const EMAIL_MAX = 254;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;
export const NAME_MIN = 2;
export const NAME_MAX = 80;
export const CONSENT_VERSION_MAX = 30;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  return normalized.length <= EMAIL_MAX && EMAIL_PATTERN.test(normalized);
}

export const emailSchema = z
  .string()
  .trim()
  .max(EMAIL_MAX, "Email maksimal 254 karakter.")
  .refine((value) => EMAIL_PATTERN.test(value), {
    error: "Format email tidak valid.",
  });

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN, "Kata sandi minimal 8 karakter.")
  .max(PASSWORD_MAX, "Kata sandi maksimal 72 karakter.")
  .refine((value) => /[A-Za-z]/.test(value) && /[0-9]/.test(value), {
    error: "Kata sandi harus memuat minimal satu huruf dan satu angka.",
  });

export const nameSchema = z
  .string()
  .trim()
  .min(NAME_MIN, "Nama minimal 2 karakter.")
  .max(NAME_MAX, "Nama maksimal 80 karakter.");

export const consentVersionSchema = z
  .string()
  .trim()
  .min(1, "Versi persetujuan wajib diisi.")
  .max(CONSENT_VERSION_MAX, "Versi persetujuan terlalu panjang.");

const CONSENT_REQUIRED_MESSAGE =
  "Kamu harus menyetujui kebijakan privasi dan penggunaan AI sebelum melanjutkan.";

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  consentAccepted: z.boolean().refine((value) => value === true, {
    error: CONSENT_REQUIRED_MESSAGE,
  }),
  consentVersion: consentVersionSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, "Kata sandi wajib diisi.")
    .max(PASSWORD_MAX, "Kata sandi maksimal 72 karakter."),
});

export const demoLoginSchema = z.object({
  password: z
    .string()
    .min(1, "Kata sandi demo wajib diisi.")
    .max(PASSWORD_MAX, "Kata sandi maksimal 72 karakter."),
});

export const consentSchema = z.object({
  version: consentVersionSchema,
  accepted: z.boolean().refine((value) => value === true, {
    error: "Persetujuan harus diberikan.",
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type DemoLoginInput = z.infer<typeof demoLoginSchema>;
export type ConsentInput = z.infer<typeof consentSchema>;
