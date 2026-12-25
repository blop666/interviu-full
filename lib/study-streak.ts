import { getWibDateKey } from "@/lib/time";

export interface StudyDay {
  /** Local date as "YYYY-MM-DD". The last entry is today. */
  date: string;
  /** Minutes practiced that day. */
  minutes: number;
}

/**
 * Bangun deretan 182 hari (26 minggu) kosong dengan 0 menit latihan,
 * berakhir pada tanggal referensi (hari ini WIB).
 */
export function buildEmptyStudyDays(
  referenceDate: Date = new Date(),
  totalDays = 182,
): StudyDay[] {
  const result: StudyDay[] = [];
  const refTime = referenceDate.getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  for (let offset = totalDays - 1; offset >= 0; offset--) {
    const d = new Date(refTime - offset * dayMs);
    result.push({
      date: getWibDateKey(d),
      minutes: 0,
    });
  }

  return result;
}

export type SessionActivityItem = {
  status: string;
  currentTurn: number;
  createdAt: Date | string;
  lastActivityAt?: Date | string | null;
};

/**
 * Estimasi durasi menit aktif yang dihabiskan pengguna untuk sebuah sesi wawancara.
 * - Sesi lengkap (6 pertanyaan): normalnya 15 - 30 menit (standar 20 mnt).
 * - Sesi parsial: dihitung berdasarkan jumlah giliran (currentTurn * 3 mnt).
 * - Sesi draft: 0 menit (belum dijalankan).
 */
export function estimateSessionMinutes(session: SessionActivityItem): number {
  if (session.status === "draft") {
    return 0;
  }

  const createdTime = new Date(session.createdAt).getTime();
  const lastTime = session.lastActivityAt
    ? new Date(session.lastActivityAt).getTime()
    : createdTime;
  const elapsedMinutes = Math.max(0, Math.round((lastTime - createdTime) / 60000));
  const turnMinutes = Math.max(0, session.currentTurn) * 3;

  if (session.status === "completed") {
    return Math.max(15, Math.min(45, Math.max(elapsedMinutes, turnMinutes, 20)));
  }

  if (session.status === "partial") {
    return Math.max(5, Math.min(30, Math.max(elapsedMinutes, turnMinutes)));
  }

  // in_progress / abandoned
  if (turnMinutes > 0) {
    return Math.max(3, Math.min(25, Math.max(elapsedMinutes, turnMinutes)));
  }

  return Math.min(10, Math.max(1, elapsedMinutes));
}

/**
 * Hitung 182 hari aktivitas latihan dari daftar sesi riil di database.
 */
export function calculateStudyDays(
  sessionsList: SessionActivityItem[],
  referenceDate: Date = new Date(),
  totalDays = 182,
): StudyDay[] {
  const days = buildEmptyStudyDays(referenceDate, totalDays);
  const dayIndexMap = new Map<string, number>();
  for (let i = 0; i < days.length; i++) {
    dayIndexMap.set(days[i]!.date, i);
  }

  for (const session of sessionsList) {
    const mins = estimateSessionMinutes(session);
    if (mins <= 0) continue;

    const dateKey = getWibDateKey(new Date(session.createdAt));
    const idx = dayIndexMap.get(dateKey);
    if (idx !== undefined && days[idx]) {
      days[idx].minutes = Math.min(600, days[idx].minutes + mins);
    }
  }

  return days;
}

/**
 * Deterministic 26-week (182 days) stub practice history ending at referenceDate.
 * Used while BE is in stub mode (USE_STUB_BE = true).
 */
export function buildStubStudyDays(
  referenceDate: Date = new Date(),
  totalDays = 182
): StudyDay[] {
  const pattern = [0, 25, 45, 20, 0, 60, 30, 15, 40, 50, 0, 25, 35, 70];
  const result: StudyDay[] = [];

  for (let offset = totalDays - 1; offset >= 0; offset--) {
    const d = new Date(referenceDate);
    d.setDate(d.getDate() - offset);
    const isToday = offset === 0;
    const idx = (totalDays - 1 - offset) % pattern.length;
    // Keep recent 6 days active so streak & weekly goal feel realistic in stub preview
    const minutes = isToday
      ? 15
      : offset <= 6
        ? [25, 45, 20, 35, 50, 30][offset - 1] ?? 25
        : pattern[idx] ?? 0;

    result.push({
      date: getWibDateKey(d),
      minutes,
    });
  }

  return result;
}
