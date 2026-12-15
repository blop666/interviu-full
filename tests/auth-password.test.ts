import { describe, expect, it } from "vitest";

import {
  burnPasswordVerification,
  hashPassword,
  verifyPassword,
} from "@/lib/auth/password";

describe("hashPassword / verifyPassword", () => {
  it("menyimpan hash dengan format scrypt$salt$hash", async () => {
    const hash = await hashPassword("Password123");
    const parts = hash.split("$");

    expect(parts).toHaveLength(3);
    expect(parts[0]).toBe("scrypt");
    expect(parts[1]?.length).toBeGreaterThan(0);
    expect(parts[2]?.length).toBeGreaterThan(0);
  });

  it("menghasilkan salt berbeda untuk password yang sama", async () => {
    const first = await hashPassword("Password123");
    const second = await hashPassword("Password123");
    expect(first).not.toBe(second);
  });

  it("menerima password yang benar", async () => {
    const hash = await hashPassword("Password123");
    await expect(verifyPassword("Password123", hash)).resolves.toBe(true);
  });

  it("menolak password yang salah", async () => {
    const hash = await hashPassword("Password123");
    await expect(verifyPassword("Password124", hash)).resolves.toBe(false);
  });

  it("menolak hash dengan format rusak", async () => {
    await expect(verifyPassword("Password123", "bukan-hash")).resolves.toBe(
      false,
    );
    await expect(verifyPassword("Password123", "scrypt$$")).resolves.toBe(
      false,
    );
  });

  it("burnPasswordVerification tidak melempar error", async () => {
    await expect(
      burnPasswordVerification("apa saja"),
    ).resolves.toBeUndefined();
  });
});
