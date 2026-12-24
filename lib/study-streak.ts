export interface StudyDay {
  /** Local date as "YYYY-MM-DD". The last entry is today. */
  date: string;
  /** Minutes practiced that day. */
  minutes: number;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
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
      date: toIsoDate(d),
      minutes,
    });
  }

  return result;
}
