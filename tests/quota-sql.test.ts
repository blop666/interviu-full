import { describe, expect, it } from "vitest";
import { PgDialect } from "drizzle-orm/pg-core";

import { buildQuotaIncrementSql } from "@/lib/quota/usage";

/**
 * Regresi untuk jebakan "parameter untyped" PostgreSQL.
 *
 * Driver postgres-js mengirim angka sebagai parameter untyped (OID 0).
 * Tanpa cast `::int`, `WHERE $1 <= $2` diselesaikan PostgreSQL sebagai
 * perbandingan TEKS: "11" > "10000000" secara leksikografis, sehingga kuota
 * ditolak jauh sebelum batasnya tercapai. Test ini menjaga cast tetap ada.
 */
describe("SQL inkremen kuota", () => {
  const dialect = new PgDialect();

  const built = dialect.sqlToQuery(
    buildQuotaIncrementSql({
    scopeKey: "global",
    userId: null,
    column: "tokens_count",
    dateWib: "2026-12-15",
    amount: 11,
    limit: 10_000_000,
    }),
  );

  it("memberi cast ::int pada setiap parameter numerik", () => {
    // amount (4x) + limit (2x) harus selalu punya cast.
    expect(built.sql.match(/::int/g) ?? []).toHaveLength(6);
  });

  it("tidak pernah membandingkan dua parameter tanpa cast", () => {
    // Pola berbahaya: $n <= $m atau $n < $m tanpa ::int di antaranya.
    expect(built.sql).not.toMatch(/\$\d+\s*(<=|<|>=|>)\s*\$\d+/);
  });

  it("memakai ON CONFLICT pada (scope_key, date_wib)", () => {
    expect(built.sql).toContain("ON CONFLICT (scope_key, date_wib)");
  });

  it("menjumlahkan ke kolom yang sama saat konflik", () => {
    expect(built.sql).toContain(
      "SET tokens_count = usage_counters.tokens_count + ",
    );
  });
});
