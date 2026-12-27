"use client";

import * as React from "react";
import Link from "next/link";
import { BookStack, Microphone, Translate } from "iconoir-react";
import { cn } from "@/lib/utils";

export type ProjectStatusVariant = "completed" | "in_progress" | "partial" | "draft" | "abandoned";

export interface ConversationRow {
  id: string;
  languageLabel: string;
  targetLang: string;
  modeLabel: string;
  mode: "practice" | "simulation";
  statusText: string;
  statusVariant: ProjectStatusVariant;
  dateLabel: string;
  currentTurn: number;
  totalTurns: number;
  contentScore: number | null;
  languageScore: number | null;
  actionLabel: string;
  actionHref: string;
}

export interface ProjectDataTableProps {
  rows: ConversationRow[];
  emptyMessage?: string;
  className?: string;
}

const STATUS_BADGE_CLASSES: Record<ProjectStatusVariant, string> = {
  completed: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
  in_progress: "bg-[var(--color-surface-tint)] text-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/20",
  partial: "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80",
  draft: "bg-slate-100 text-slate-700",
  abandoned: "bg-red-50 text-red-700",
};

export function ProjectDataTable({
  rows,
  emptyMessage = "Belum ada riwayat percakapan.",
  className,
}: ProjectDataTableProps) {
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table className="w-full min-w-[660px] border-collapse text-left">
        <thead>
          <tr className="border-b border-[var(--color-border-subtle)] text-[11px] font-semibold uppercase tracking-wide text-[var(--color-secondary)]">
            <th className="py-2.5 pr-3 pl-5">Bahasa</th>
            <th className="px-3 py-2.5">Mode</th>
            <th className="px-3 py-2.5">Status</th>
            <th className="px-3 py-2.5">Tanggal</th>
            <th className="px-3 py-2.5">Progres</th>
            <th className="px-3 py-2.5 text-right">Skor Isi</th>
            <th className="px-3 py-2.5 text-right">Skor Bahasa</th>
            <th className="py-2.5 pr-5 pl-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border-subtle)] text-xs">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={8}
                className="px-5 py-8 text-center text-sm text-[var(--color-secondary)]"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const pct = Math.min(
                100,
                Math.round((row.currentTurn / Math.max(1, row.totalTurns)) * 100),
              );
              return (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-[var(--color-surface-mist)]/45"
                >
                  <td className="py-3 pr-3 pl-5">
                    <div className="flex items-center gap-2 font-semibold text-[var(--color-on-surface)]">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
                        <Translate className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="whitespace-nowrap">{row.languageLabel}</span>
                    </div>
                  </td>

                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-mist)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-on-surface)]">
                      {row.mode === "practice" ? (
                        <BookStack className="h-3 w-3 text-[var(--color-primary)]" aria-hidden="true" />
                      ) : (
                        <Microphone className="h-3 w-3 text-[var(--color-secondary)]" aria-hidden="true" />
                      )}
                      {row.modeLabel}
                    </span>
                  </td>

                  <td className="px-3 py-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        STATUS_BADGE_CLASSES[row.statusVariant],
                      )}
                    >
                      {row.statusText}
                    </span>
                  </td>

                  <td className="px-3 py-3 whitespace-nowrap text-[var(--color-secondary)] tabular-nums">
                    {row.dateLabel}
                  </td>

                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="w-8 font-medium text-[var(--color-on-surface)]">
                        {row.currentTurn}/{row.totalTurns}
                      </span>
                      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--color-surface-mist)]">
                        <span
                          className="block h-full rounded-full bg-[var(--color-primary)]"
                          style={{ width: `${pct}%` }}
                        />
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-3 text-right font-semibold text-[var(--color-on-surface)] tabular-nums">
                    {row.contentScore !== null ? `${row.contentScore}/100` : "—"}
                  </td>

                  <td className="px-3 py-3 text-right font-semibold text-[var(--color-on-surface)] tabular-nums">
                    {row.languageScore !== null ? `${row.languageScore}/100` : "—"}
                  </td>

                   <td className="py-3 pr-5 pl-3 text-center">
                     <Link
                       href={row.actionHref}
                       className="inline-flex min-h-[32px] items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-center text-[11.5px] font-medium text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-tint)]"
                     >
                       <span>{row.actionLabel}</span>
                     </Link>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ProjectDataTable;
