/** Zona waktu seluruh batas kuota harian InterviU. */
export const WIB_TIMEZONE = "Asia/Jakarta";

/** Tanggal WIB dalam format YYYY-MM-DD (reset kuota pukul 00:00 WIB). */
export function getWibDateKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: WIB_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Bulan WIB dalam format YYYY-MM (reset kuota bulanan suara). */
export function getWibMonthKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: WIB_TIMEZONE,
    year: "numeric",
    month: "2-digit",
  }).format(date);
}

/** Awal hari WIB (00:00) sebagai objek Date. */
export function startOfWibDay(date: Date = new Date()): Date {
  const key = getWibDateKey(date);
  return new Date(`${key}T00:00:00+07:00`);
}

/** Sisa detik menuju pergantian hari WIB (untuk ditampilkan ke FE). */
export function secondsUntilNextWibDay(date: Date = new Date()): number {
  const start = startOfWibDay(date);
  const next = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return Math.max(0, Math.floor((next.getTime() - date.getTime()) / 1000));
}
