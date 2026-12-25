"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import {
  Check,
  EditPencil,
  FireFlame,
  Minus,
  Plus,
  TriangleFlag,
  Trophy,
  Xmark,
} from "iconoir-react";
import type { StudyDay } from "@/lib/study-streak";

export interface StudyStreakCardProps {
  /** Consecutive days, oldest first, ending today. */
  days: StudyDay[];
  /** Minutes a day needs to count for the streak. */
  dailyMinimum?: number;
  /** Starting weekly goal in hours. */
  weeklyGoal?: number;
  /** Minutes added by the log button. */
  lessonMinutes?: number;
  /** Most weeks shown in the heatmap; adapts to fit container width. */
  weeks?: number;
  /** Signal colour: streak tile, ring and heatmap (hex). */
  coral?: string;
  /** Deep panel colour: goal tile and buttons (hex). */
  navy?: string;
  greetingTitle?: string;
  greetingSubtitle?: string;
  onLog?: (day: StudyDay) => void;
  onGoalChange?: (hours: number) => void;
  className?: string;
}

const DOW = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const MON = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const ROW_LABEL = ["Sen", "", "Rab", "", "Jum", "", ""];

const parseDate = (d: string) => {
  const [y = 1970, m = 1, day = 1] = d.split("-").map(Number);
  return new Date(y, m - 1, day);
};

const formatDayLabel = (d: string) => {
  const t = parseDate(d);
  return `${DOW[t.getDay()]}, ${t.getDate()} ${MON[t.getMonth()]}`;
};

const formatHoursMinutes = (min: number) =>
  min < 60 ? `${min} mnt` : `${Math.floor(min / 60)}j ${String(min % 60).padStart(2, "0")}m`;

const heatLevel = (m: number) =>
  m <= 0 ? 0 : m < 25 ? 1 : m < 45 ? 2 : m < 70 ? 3 : 4;

const CELL = 13;
const GAP = 3;
const ROW_W = 30;

const CSS = `
.as-root{
  --as-coral-tile:color-mix(in oklab,var(--as-coral) 82%,#000);
  --as-on-coral:#ffffff;
  --as-coral-ink:color-mix(in oklab,var(--as-on-coral) 86%,var(--as-coral-tile));
  --as-deep:var(--as-navy);
  --as-on-deep:var(--color-surface-mist);
  --as-on-deep-muted:color-mix(in oklab,var(--color-surface-mist) 72%,var(--as-navy));
  --as-panel:color-mix(in oklab,var(--color-surface) 88%,var(--color-surface-tint));
  --as-cell:color-mix(in oklab,var(--color-on-surface) 8%,transparent);
  --as-line:var(--color-border-card);
  --as-shadow:var(--shadow-soft);
  font-variant-numeric:tabular-nums;
  -webkit-font-smoothing:antialiased;
}
.as-root :focus-visible{outline:2px solid var(--color-primary);outline-offset:2px}
.as-coral :focus-visible,.as-navy :focus-visible{outline-color:currentColor}
.as-hc{display:block;aspect-ratio:1;border-radius:4px;background:var(--as-cell);transition:background-color .4s,box-shadow .2s}
.as-hc.l1{background:color-mix(in oklab,var(--as-coral) 26%,var(--as-panel))}
.as-hc.l2{background:color-mix(in oklab,var(--as-coral) 48%,var(--as-panel))}
.as-hc.l3{background:color-mix(in oklab,var(--as-coral) 74%,var(--as-panel))}
.as-hc.l4{background:var(--as-coral)}
.as-hc.now{box-shadow:inset 0 0 0 1.5px color-mix(in oklab,var(--color-on-surface) 60%,transparent)}
.as-hc.on{box-shadow:0 0 0 2px var(--color-surface),0 0 0 3.5px var(--color-on-surface)}
.as-ring-fill{transition:stroke-dashoffset 1s cubic-bezier(.22,1,.36,1)}
.as-bar-fill{transition:transform .7s cubic-bezier(.22,1,.36,1)}
.as-now{animation:as-breathe 2.4s ease-in-out infinite}
@keyframes as-breathe{50%{opacity:.5}}
@media (prefers-reduced-motion:reduce){
  .as-now{animation:none}
  .as-ring-fill,.as-bar-fill{transition:none}
}
`;

function AnimatedNumber({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = Number(el.textContent) || 0;
    if (
      from === value ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      el.textContent = String(value);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 900;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(from + (value - from) * eased));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}

function useContainerWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.round(entry.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return [ref, width] as const;
}

export function StudyStreakCard({
  days: daysIn,
  dailyMinimum = 20,
  weeklyGoal = 4,
  lessonMinutes = 15,
  weeks = 26,
  coral = "var(--color-primary)",
  navy = "var(--color-on-surface)",
  greetingTitle,
  greetingSubtitle,
  onLog,
  onGoalChange,
  className = "",
}: StudyStreakCardProps) {
  const uid = useId();
  const [days, setDays] = useState<StudyDay[]>(daysIn);
  const [prevDaysIn, setPrevDaysIn] = useState(daysIn);

  if (prevDaysIn !== daysIn) {
    setPrevDaysIn(daysIn);
    setDays(daysIn);
  }

  const [goal, setGoal] = useState(weeklyGoal);
  const [edit, setEdit] = useState(false);
  const [cursor, setCursor] = useState<number | null>(null);
  const [say, setSay] = useState("");
  const editBtn = useRef<HTMLButtonElement>(null);
  const [heatRef, heatW] = useContainerWidth<HTMLDivElement>();

  const hit = (d?: StudyDay) => Boolean(d) && d!.minutes >= dailyMinimum;
  const todayDay = days[days.length - 1];

  let streak = 0;
  for (let i = days.length - (hit(todayDay) ? 1 : 2); i >= 0 && hit(days[i]); i--) {
    streak++;
  }

  let best = 0;
  let run = 0;
  for (const d of days) {
    run = hit(d) ? run + 1 : 0;
    best = Math.max(best, run);
  }

  const week = days.slice(-7);
  const weekMin = week.reduce((a, d) => a + d.minutes, 0);
  const pct = Math.min(1, weekMin / 60 / goal);
  const barMax = Math.max(dailyMinimum * 3, 60, ...week.map((d) => d.minutes));

  const fit = heatW
    ? Math.max(8, Math.floor((heatW - ROW_W + GAP) / (CELL + GAP)))
    : weeks;
  const weeksShown = Math.min(weeks, fit);
  const lead = todayDay ? (parseDate(todayDay.date).getDay() + 6) % 7 : 0;
  const cellsN = Math.min(days.length, (weeksShown - 1) * 7 + lead + 1);
  const shown = days.slice(-cellsN);
  const blanks = shown[0] ? (parseDate(shown[0].date).getDay() + 6) % 7 : 0;
  const cells: (StudyDay | null)[] = [
    ...Array.from({ length: blanks }, () => null),
    ...shown,
  ];
  const cols = Math.ceil(cells.length / 7);
  const safeCursor = cursor !== null && cursor < cells.length ? cursor : null;
  const cur = safeCursor !== null ? cells[safeCursor] : null;
  const totalMin = shown.reduce((a, d) => a + d.minutes, 0);
  const active = shown.filter((d) => d.minutes > 0).length;

  const monthCols: { col: number; text: string }[] = [];
  for (let c = 0; c < cols; c++) {
    const firstDay = cells.slice(c * 7, c * 7 + 7).find((d): d is StudyDay => Boolean(d));
    if (!firstDay) continue;
    const t = parseDate(firstDay.date);
    const prev = monthCols[monthCols.length - 1];
    if (c === 0 ? t.getDate() <= 21 : t.getDate() <= 7) {
      if (!prev || c - prev.col >= 3) {
        monthCols.push({ col: c, text: MON[t.getMonth()] ?? "" });
      }
    }
  }

  const logLesson = () => {
    if (!todayDay) return;
    const wasHit = hit(todayDay);
    const next: StudyDay = {
      ...todayDay,
      minutes: Math.min(600, todayDay.minutes + lessonMinutes),
    };
    setDays((prev) => [...prev.slice(0, -1), next]);
    onLog?.(next);
    setSay(
      `${lessonMinutes} menit dicatat. ${
        !wasHit && next.minutes >= dailyMinimum
          ? `Rangkaian latihan menjadi ${streak + 1} hari.`
          : `Total hari ini ${formatHoursMinutes(next.minutes)}.`
      }`
    );
  };

  const changeGoal = (h: number) => {
    setGoal(h);
    onGoalChange?.(h);
  };

  const closeEdit = () => {
    setEdit(false);
    window.requestAnimationFrame(() => editBtn.current?.focus());
  };

  const heatKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: 7,
      ArrowLeft: -7,
      ArrowDown: 1,
      ArrowUp: -1,
    };
    if (e.key === "Escape") return setCursor(null);
    const delta = moves[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    const start = safeCursor ?? cells.length - 1;
    let nextIdx = start + delta;
    if (nextIdx < 0 || nextIdx >= cells.length || !cells[nextIdx]) nextIdx = start;
    setCursor(nextIdx);
  };

  const tipCol = safeCursor !== null ? Math.floor(safeCursor / 7) : 0;
  const tipRow = safeCursor !== null ? safeCursor % 7 : 0;
  const tipAlign = tipCol < 3 ? "start" : tipCol > cols - 4 ? "end" : "mid";
  const cellPct = 100 / cols;

  const R = 40;
  const SW = 11;
  const C = 2 * Math.PI * R;

  return (
    <section
      className={`as-root flex w-full flex-col rounded-[28px] bg-[var(--as-panel)] p-3 text-[var(--color-on-surface)] shadow-[inset_0_0_0_1px_var(--as-line),var(--as-shadow)] sm:p-3.5 ${className}`}
      style={{ "--as-coral": coral, "--as-navy": navy } as CSSProperties}
      aria-label="Konsistensi latihan"
    >
      <style>{CSS}</style>
      <span className="sr-only" aria-live="polite">
        {say}
      </span>

      {greetingTitle && (
        <div className="px-1.5 pb-3.5">
          <h1 className="font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-[28px]">
            {greetingTitle}
          </h1>
          {greetingSubtitle && (
            <p className="mt-0.5 text-xs text-[var(--color-secondary)]">
              {greetingSubtitle}
            </p>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] sm:gap-3.5">
        {/* Streak Tile */}
        <div className="as-coral flex flex-col rounded-[22px] bg-[var(--as-coral-tile)] p-4 text-[var(--as-on-coral)] sm:p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-semibold text-[var(--as-coral-ink)]">
              Konsistensi latihan
            </span>
            <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-[color-mix(in_oklab,var(--as-on-coral)_16%,transparent)] px-2.5 text-[11.5px] font-semibold">
              <Trophy className="h-3 w-3" aria-hidden="true" />
              Rekor {best} hari
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <div className="flex items-end gap-2.5">
              <AnimatedNumber
                value={streak}
                className="text-[48px] font-medium leading-[0.9] tracking-[-0.045em] sm:text-[56px]"
              />
              <div className="pb-0.5">
                <FireFlame className="h-4 w-4" aria-hidden="true" />
                <span className="mt-0.5 block text-[13px] font-semibold leading-tight text-[var(--as-coral-ink)]">
                  hari berturut
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={logLesson}
              className="mb-0.5 inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-[var(--as-deep)] px-4 text-[13px] font-semibold text-[var(--as-on-deep)] shadow-[0_10px_20px_-12px_rgb(0_0_0/.6)] transition-transform duration-300 hover:-translate-y-px active:translate-y-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Catat {lessonMinutes} mnt
            </button>
          </div>

          {/* Weekly Bars */}
          <div className="mt-auto pt-4">
            <div className="flex items-baseline justify-between gap-2 text-[11.5px] font-semibold text-[var(--as-coral-ink)]">
              <span>Minggu ini ({formatHoursMinutes(weekMin)})</span>
              <span>
                {hit(todayDay)
                  ? "Hari ini tercatat"
                  : `Min. ${dailyMinimum} mnt/hari`}
              </span>
            </div>

            <div
              className="relative mt-1.5"
              role="list"
              aria-label={`Minggu ini; minimal ${dailyMinimum} menit per hari`}
            >
              <i
                className="pointer-events-none absolute inset-x-0 z-[1] block border-t border-dashed border-[color-mix(in_oklab,var(--as-on-coral)_55%,transparent)]"
                style={{
                  bottom: `calc(18px + ${(dailyMinimum / barMax) * 44}px)`,
                }}
                aria-hidden="true"
              />
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {week.map((d, i) => {
                  const isToday = i === week.length - 1;
                  const met = hit(d);
                  const h = Math.max(7, Math.min(100, (d.minutes / barMax) * 100));
                  return (
                    <div
                      key={d.date}
                      role="listitem"
                      className="flex flex-col items-center gap-1.5"
                      aria-label={`${formatDayLabel(d.date)}: ${d.minutes} menit${
                        met ? ", tercapai" : ""
                      }`}
                    >
                      <span
                        className={`relative block h-[44px] w-full overflow-hidden rounded-[9px] bg-[color-mix(in_oklab,var(--as-on-coral)_14%,transparent)] ${
                          isToday ? "shadow-[inset_0_0_0_1.5px_var(--as-on-coral)]" : ""
                        }`}
                      >
                        <i
                          className={`as-bar-fill absolute inset-x-0 bottom-0 block origin-bottom rounded-[9px] ${
                            met
                              ? "bg-[var(--as-on-coral)]"
                              : "bg-[color-mix(in_oklab,var(--as-on-coral)_45%,transparent)]"
                          } ${isToday && !met ? "as-now" : ""}`}
                          style={{ height: `${h}%` }}
                        />
                      </span>
                      <small
                        className={`h-3.5 text-[11px] font-bold leading-3.5 ${
                          isToday ? "" : "text-[var(--as-coral-ink)]"
                        }`}
                      >
                        {isToday ? "Hari ini" : DOW[parseDate(d.date).getDay()]?.slice(0, 2)}
                      </small>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Goal Tile */}
        <div
          className="as-navy flex flex-col rounded-[22px] bg-[var(--as-deep)] p-4 text-[var(--as-on-deep)] sm:p-4"
          onKeyDown={(e) => e.key === "Escape" && edit && closeEdit()}
        >
          <div className="flex items-center justify-between">
            <h2
              id={`${uid}-goal`}
              className="text-[13px] font-semibold text-[var(--as-on-deep-muted)]"
            >
              Target mingguan
            </h2>
            <button
              ref={editBtn}
              type="button"
              aria-label={edit ? "Tutup pengubah target" : "Ubah target mingguan"}
              aria-expanded={edit}
              onClick={() => (edit ? closeEdit() : setEdit(true))}
              className="grid h-8 w-8 place-items-center rounded-full shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--as-on-deep)_25%,transparent)] transition-colors hover:bg-white/10"
            >
              {edit ? (
                <Xmark className="h-4 w-4" aria-hidden="true" />
              ) : (
                <EditPencil className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {edit ? (
            <div className="mt-auto">
              <p className="text-[14px] font-semibold text-[var(--as-on-deep-muted)]">
                Jam per minggu
              </p>
              <div className="mt-3 flex items-center gap-4">
                <button
                  type="button"
                  aria-label="Kurangi satu jam"
                  disabled={goal <= 1}
                  onClick={() => changeGoal(goal - 1)}
                  className="grid h-12 w-12 place-items-center rounded-full bg-white/10 transition-opacity disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <output
                  aria-live="polite"
                  className="min-w-[2.2ch] text-center text-[52px] font-medium leading-none tracking-[-0.03em]"
                >
                  {goal}
                </output>
                <button
                  type="button"
                  aria-label="Tambah satu jam"
                  disabled={goal >= 40}
                  onClick={() => changeGoal(goal + 1)}
                  className="grid h-12 w-12 place-items-center rounded-full bg-white/10 transition-opacity disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <button
                type="button"
                onClick={closeEdit}
                className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--as-on-deep)] px-4 text-[14px] font-semibold text-[var(--as-deep)]"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                Selesai
              </button>
            </div>
          ) : (
            <div className="mt-auto flex flex-col">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-0.5">
                    <AnimatedNumber
                      value={Math.round(pct * 100)}
                      className="text-[44px] font-medium leading-none tracking-[-0.04em]"
                    />
                    <span className="text-[16px] font-semibold text-[var(--as-on-deep-muted)]">
                      %
                    </span>
                  </div>
                  <small className="mt-1.5 block text-[12.5px] font-semibold text-[var(--as-on-deep-muted)]">
                    {(weekMin / 60).toFixed(1)} dari {goal} jam, 7 hari terakhir
                  </small>
                </div>

                <div
                  className="relative w-[84px] flex-none"
                  role="meter"
                  aria-labelledby={`${uid}-goal`}
                  aria-valuenow={Math.round(pct * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <svg
                    viewBox="0 0 100 100"
                    className="block h-auto w-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r={R}
                      fill="none"
                      strokeWidth={SW}
                      stroke="color-mix(in oklab,var(--as-on-deep) 15%,transparent)"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r={R}
                      fill="none"
                      strokeWidth={SW}
                      stroke="var(--color-tertiary)"
                      strokeLinecap="round"
                      strokeDasharray={C}
                      strokeDashoffset={C * (1 - pct)}
                      className="as-ring-fill"
                    />
                  </svg>
                  <span className="absolute inset-0 grid place-items-center text-[var(--color-tertiary)]">
                    <TriangleFlag className="h-6 w-6" aria-hidden="true" />
                  </span>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-[color-mix(in_oklab,var(--as-on-deep)_16%,transparent)] pt-2 text-[11.5px] font-semibold">
                <span className="flex flex-col gap-0.5">
                  <span className="text-[var(--as-on-deep-muted)]">Tersisa</span>
                  <span className="flex items-center gap-1.5 text-[13.5px]">
                    <i className="h-2 w-2 rounded-full bg-[var(--color-tertiary)]" />
                    {pct >= 1
                      ? "Target tercapai"
                      : `${(goal - weekMin / 60).toFixed(1)} jam`}
                  </span>
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-[var(--as-on-deep-muted)]">Target harian</span>
                  <span className="text-[13.5px]">
                    {formatHoursMinutes(Math.ceil(Math.max(0, goal * 60 - weekMin) / 7))}/hari
                  </span>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Heatmap Panel */}
      <div className="mt-3 flex flex-1 flex-col justify-between rounded-[22px] bg-[var(--color-surface)] p-3.5 shadow-[inset_0_0_0_1px_var(--as-line)] sm:px-4 sm:py-4">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1.5">
          <div>
            <h3 className="text-[13.5px] font-semibold tracking-[-0.01em] text-[var(--color-on-surface)]">
              {weeksShown} minggu terakhir
            </h3>
          </div>
          <dl className="flex gap-4 text-[11.5px] sm:gap-5">
            {[
              ["Total waktu", formatHoursMinutes(totalMin)],
              ["Hari aktif", String(active)],
              [
                "Rata-rata/hari",
                formatHoursMinutes(Math.round(totalMin / Math.max(1, active))),
              ],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col">
                <dt className="font-medium text-[var(--color-secondary)]">{k}</dt>
                <dd className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--color-on-surface)]">
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div ref={heatRef} className="mt-2">
          <div
            className="relative h-5 text-[12px] font-semibold text-[var(--color-secondary)]"
            style={{ marginLeft: ROW_W }}
            aria-hidden="true"
          >
            {monthCols.map((m) => (
              <span
                key={`${m.col}-${m.text}`}
                className="absolute top-0"
                style={{ left: `${m.col * cellPct}%` }}
              >
                {m.text}
              </span>
            ))}
          </div>

          <div className="flex">
            <div
              className="grid flex-none text-[11.5px] font-semibold text-[var(--color-secondary)]"
              style={{
                width: ROW_W,
                gridTemplateRows: "repeat(7, minmax(0, 1fr))",
                rowGap: GAP,
              }}
              aria-hidden="true"
            >
              {ROW_LABEL.map((r, i) => (
                <span key={i} className="flex items-center leading-none">
                  {r}
                </span>
              ))}
            </div>

            <div className="relative min-w-0 flex-1">
              <div
                className="grid rounded-md"
                style={{
                  gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                  gridAutoFlow: "column",
                  gridTemplateRows: "repeat(7, auto)",
                  gap: GAP,
                }}
                role="group"
                aria-label="Menit latihan per hari; gunakan tombol panah untuk berpindah"
                aria-describedby={`${uid}-tip`}
                tabIndex={0}
                onKeyDown={heatKey}
                onFocus={() => safeCursor === null && setCursor(cells.length - 1)}
                onBlur={() => setCursor(null)}
                onPointerLeave={() => setCursor(null)}
              >
                {cells.map((d, i) =>
                  d ? (
                    <i
                      key={d.date}
                      className={`as-hc l${heatLevel(d.minutes)} ${
                        i === cells.length - 1 ? "now" : ""
                      } ${safeCursor === i ? "on" : ""}`}
                      onPointerEnter={() => setCursor(i)}
                    />
                  ) : (
                    <i key={`b${i}`} className="block aspect-square" />
                  )
                )}
              </div>

              {cur && (
                <div
                  className="pointer-events-none absolute z-10"
                  style={{
                    left: `${(tipCol + 0.5) * cellPct}%`,
                    top: `${(tipRow / 7) * 100}%`,
                  }}
                >
                  <div
                    className={`absolute bottom-[6px] whitespace-nowrap rounded-xl bg-[var(--color-on-surface)] px-3 py-2 text-white shadow-[0_12px_30px_-12px_rgb(0_0_0/.5)] ${
                      tipAlign === "start"
                        ? "-left-4"
                        : tipAlign === "end"
                          ? "-right-4"
                          : "left-0 -translate-x-1/2"
                    }`}
                  >
                    <span className="block text-[12px] font-medium opacity-80">
                      {formatDayLabel(cur.date)}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold">
                      <i
                        className={`as-hc l${heatLevel(cur.minutes)} w-2.5 rounded-[3px]`}
                      />
                      {cur.minutes ? formatHoursMinutes(cur.minutes) : "Tidak ada sesi"}
                      {hit(cur) && (
                        <Check
                          className="h-3.5 w-3.5 opacity-80"
                          aria-label="tercapai"
                        />
                      )}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[12px] font-semibold text-[var(--color-secondary)]">
          <p id={`${uid}-tip`} aria-live="polite" className="min-h-[1rem]">
            {cur
              ? `${formatDayLabel(cur.date)}: ${
                  cur.minutes ? formatHoursMinutes(cur.minutes) : "tidak ada sesi"
                }`
              : ""}
          </p>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="mr-1">Sedikit</span>
            {[0, 1, 2, 3, 4].map((l) => (
              <i key={l} className={`as-hc l${l} w-3.5`} />
            ))}
            <span className="ml-1">Banyak</span>
          </div>
        </div>
      </div>
    </section>
  );
}
