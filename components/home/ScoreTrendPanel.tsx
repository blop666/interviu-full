"use client";

import { Card } from "@heroui/react";
import { GraphUp } from "iconoir-react";
import { ScoreTrendChart } from "@/components/ui/score-trend-chart";
import type { HomeSummaryDTO } from "@/types/home";

export function ScoreTrendPanel({ points }: { points: HomeSummaryDTO["scoreTrend"] }) {
  return (
    <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <div className="flex items-center gap-2">
        <GraphUp className="h-5 w-5 shrink-0 text-[var(--color-primary)]" />
        <h2 className="font-serif-display text-lg text-[var(--color-on-surface)]">Tren Skor</h2>
      </div>

      {points.length < 2 ? (
        <p className="mt-3 text-sm text-[var(--color-secondary)]">
          Tren skor muncul setelah Anda menyelesaikan dua sesi atau lebih.
        </p>
      ) : (
        <>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            Perkembangan skor Isi dan Bahasa pada sesi-sesi terakhir.
          </p>
          <ScoreTrendChart points={points} className="mt-4" />
        </>
      )}
    </Card>
  );
}
