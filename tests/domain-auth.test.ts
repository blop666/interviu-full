import { describe, expect, it } from "vitest";

import {
  emailSchema,
  isValidEmail,
  loginSchema,
  normalizeEmail,
  passwordSchema,
  registerSchema,
} from "@/lib/domain/auth";

describe("normalisasi email", () => {
  it("memotong spasi dan menurunkan huruf", () => {
    expect(normalizeEmail("  Rani@Example.COM ")).toBe("rani@example.com");
  });

  it("menolak email tanpa domain valid", () => {
    expect(isValidEmail("rani")).toBe(false);
    expect(isValidEmail("rani@contoh")).toBe(false);
    expect(isValidEmail("rani @contoh.com")).toBe(false);
  });

  it("menerima email umum", () => {
    expect(isValidEmail("rani.putri@smkn1.sch.id")).toBe(true);
    expect(emailSchema.safeParse("rani.putri@smkn1.sch.id").success).toBe(true);
  });
});

describe("kebijakan kata sandi", () => {
  it("minimal 8 karakter", () => {
    expect(passwordSchema.safeParse("Pass123").success).toBe(false);
    expect(passwordSchema.safeParse("Password1").success).toBe(true);
  });

  it("wajib memuat huruf dan angka", () => {
    expect(passwordSchema.safeParse("passwordonly").success).toBe(false);
    expect(passwordSchema.safeParse("12345678").success).toBe(false);
  });

  it("maksimal 72 karakter", () => {
    expect(passwordSchema.safeParse("a1".repeat(36)).success).toBe(true);
    expect(passwordSchema.safeParse(`${"a1".repeat(36)}x`).success).toBe(
      false,
    );
  });
});

describe("skema register dan login", () => {
  it("register menuntut persetujuan AI", () => {
    const result = registerSchema.safeParse({
      name: "Rani Putri",
      email: "rani@example.com",
      password: "Password123",
      consentAccepted: false,
      consentVersion: "2026-12-v1",
    });
    expect(result.success).toBe(false);
  });

  it("register menerima payload lengkap", () => {
    const result = registerSchema.safeParse({
      name: "Rani Putri",
      email: "rani@example.com",
      password: "Password123",
      consentAccepted: true,
      consentVersion: "2026-12-v1",
    });
    expect(result.success).toBe(true);
  });

  it("login tidak mensyaratkan consent", () => {
    const result = loginSchema.safeParse({
      email: "rani@example.com",
      password: "apa saja",
    });
    expect(result.success).toBe(true);
  });
});
