import { describe, expect, it } from "vitest";
import postgres from "postgres";

import { createDrizzleClient } from "@/lib/db";
import { toTimestamp } from "@/lib/db/timestamp";

/**
 * Regresi EXEC-016.
 *
 * `drizzle-orm/postgres-js/driver.js` menulis parser transparan ke
 * `client.options.parsers[1184]` (dan OID tanggal lainnya) saat
 * `drizzle()` dipanggil. `client.options.parsers` adalah Proxy tanpa
 * trap `set`, jadi penulisan itu menimpa parser milik client itu juga.
 *
 * Akibatnya query raw SQL (`sql.unsafe(...)`) mengembalikan timestamp
 * sebagai string PostgreSQL, bukan objek `Date` -> `row.expires_at
 * .getTime()` melempar TypeError -> HTTP 500 di seluruh route
 * terotorisasi.
 */
describe("parser tanggal client postgres", () => {
  it("memulihkan parser asli setelah drizzle() menimpanya", async () => {
    // Client tidak pernah query, jadi tidak ada koneksi yang dibuka.
    const client = postgres("postgres://probe:probe@127.0.0.1:1/probe", {
      max: 1,
    });

    try {
      const original = client.options.parsers[1184];
      expect(typeof original).toBe("function");

      createDrizzleClient(client);

      expect(client.options.parsers[1184]).toBe(original);
      expect(client.options.parsers[1114]).not.toBe(original);
    } finally {
      await client.end({ timeout: 1 });
    }
  });
});

describe("normalisasi timestamp raw SQL", () => {
  it("menerima objek Date apa adanya", () => {
    const value = new Date("2027-01-23T11:14:50.557Z");
    expect(toTimestamp(value)).toBe(value);
  });

  it("mengubah string PostgreSQL menjadi Date yang benar", () => {
    expect(toTimestamp("2027-01-23 11:14:50.557123+00").toISOString()).toBe(
      "2027-01-23T11:14:50.557Z",
    );
  });

  it("memperlakukan timestamp tanpa zona waktu sebagai UTC", () => {
    expect(toTimestamp("2027-01-23 11:14:50.557").toISOString()).toBe(
      "2027-01-23T11:14:50.557Z",
    );
  });

  it("melempar error untuk nilai yang tidak valid", () => {
    expect(() => toTimestamp("bukan tanggal")).toThrow(TypeError);
  });
});
