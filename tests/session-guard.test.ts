import { describe, expect, it, vi } from "vitest";

/**
 * Penjaga id sesi (EXEC-018).
 *
 * Id sesi SELALU bertipe uuid di database. Kalau id bebas (mis.
 * `stub-session-001`) diteruskan ke PostgreSQL, query melempar
 * `22P02 invalid input syntax for type uuid` - yang berubah jadi HTTP 500
 * di router Next.js, bukan 404.
 *
 * Aturan proyek: sumber daya yang tidak ada (atau milik orang lain) harus
 * membalas 404. Jadi penjaga id harus ada SEBELUM query apa pun.
 */

const mocks = vi.hoisted(() => ({
  select: vi.fn(),
  unsafe: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: { select: mocks.select },
  sql: { unsafe: mocks.unsafe },
}));

import {
  getOwnedSession,
  isValidSessionId,
  loadOwnedSessionWithTurn,
  maintainOwnedSession,
} from "@/lib/sessions/service";

describe("penjaga id sesi", () => {
  it("menolak id bebas yang pernah dipakai FE", () => {
    expect(isValidSessionId("stub-session-001")).toBe(false);
    expect(isValidSessionId("new")).toBe(false);
    expect(isValidSessionId("")).toBe(false);
    expect(isValidSessionId("3f2b7c1e-8a4d-4f2e-9c3b")).toBe(false);
  });

  it("menerima uuid", () => {
    expect(
      isValidSessionId("3f2b7c1e-8a4d-4f2e-9c3b-1d2e3f4a5b6c"),
    ).toBe(true);
  });

  it("getOwnedSession tidak menyentuh database untuk id non-uuid", async () => {
    await expect(
      getOwnedSession("stub-session-001", "user-1"),
    ).resolves.toBeNull();
    expect(mocks.select).not.toHaveBeenCalled();
  });

  it("loadOwnedSessionWithTurn tidak menyentuh database untuk id non-uuid", async () => {
    await expect(
      loadOwnedSessionWithTurn("stub-session-001", "user-1", 1),
    ).resolves.toBeNull();
    expect(mocks.unsafe).not.toHaveBeenCalled();
  });

  it("maintainOwnedSession tidak menyentuh database untuk id non-uuid", async () => {
    await expect(
      maintainOwnedSession("stub-session-001", "user-1"),
    ).resolves.toBeNull();
    expect(mocks.unsafe).not.toHaveBeenCalled();
  });
});
