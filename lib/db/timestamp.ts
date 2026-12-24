/**
 * Normalisasi nilai timestamp yang datang dari query RAW SQL.
 *
 * Driver `postgres` mengembalikan kolom `timestamptz` sebagai objek
 * `Date`. Kalau parser client ditimpa library lain (Drizzle memasang
 * parser transparan, lihat `lib/db/index.ts`), nilainya balik sebagai
 * string PostgreSQL (`2027-01-23 11:14:50.557123+00`).
 *
 * Kode hilir memakai `.getTime()` / `.toISOString()`, jadi bentuknya
 * harus dinormalkan tepat di batas raw SQL (EXEC-016).
 */

/** `2027-01-23 11:14:50.557` tanpa penanda zona waktu. */
const NAIVE_TIMESTAMP = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(\.\d+)?$/;

export function toTimestamp(value: unknown): Date {
  if (value instanceof Date) return value;

  if (typeof value === "number") {
    return new Date(value);
  }

  if (typeof value === "string") {
    // `timestamp without time zone` tidak punya penanda offset; Drizzle
    // juga memperlakukannya sebagai UTC. Offset ditulis `+00:00` (bukan
    // `+00`) karena V8 menolak `2027-01-23T11:14:50.557+00`.
    const normalized = NAIVE_TIMESTAMP.test(value)
      ? `${value.replace(" ", "T")}+00:00`
      : value;
    const parsed = new Date(normalized);

    if (!Number.isNaN(parsed.getTime())) return parsed;
  }

  throw new TypeError(`Nilai timestamp tidak valid: ${String(value)}`);
}
