"use client";

import type { CSSProperties } from "react";
import { Card, Label, ProgressBar } from "@heroui/react";
import { Timer } from "iconoir-react";
import type { HomeSummaryDTO } from "@/types/home";

export function QuotaSummaryCard({ quota }: { quota: HomeSummaryDTO["quota"] }) {
  const exhausted = quota.sessionsUsed >= quota.sessionsLimit;

  return (
    <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[var(--color-secondary)]">
            Kuota Sesi Hari Ini (WIB)
          </p>
          <p className="mt-2 font-serif-display text-2xl text-[var(--color-on-surface)] tabular-nums">
            {quota.sessionsUsed} / {quota.sessionsLimit} sesi
          </p>
        </div>
        <Timer className="h-5 w-5 shrink-0 text-[var(--color-primary)]" />
      </div>

      <ProgressBar
        aria-label="Sesi terpakai hari ini"
        className="mt-4"
        style={
          {
            "--progress-bar-fill": exhausted
              ? "var(--danger)"
              : "var(--color-primary)",
          } as CSSProperties
        }
        color="accent"
        value={quota.sessionsUsed}
        maxValue={quota.sessionsLimit}
      >
        <Label className="text-xs text-[var(--color-secondary)]">
          Sesi terpakai · {quota.sessionsUsed} dari {quota.sessionsLimit}
        </Label>
        <ProgressBar.Track>
          <ProgressBar.Fill />
        </ProgressBar.Track>
      </ProgressBar>

      <ProgressBar
        aria-label="Panggilan AI terpakai hari ini"
        className="mt-4"
        style={{ "--progress-bar-fill": "var(--color-secondary)" } as CSSProperties}
        color="default"
        value={quota.aiCallsUsed}
        maxValue={quota.aiCallsLimit}
      >
        <Label className="text-xs text-[var(--color-secondary)]">
          Panggilan AI · {quota.aiCallsUsed} dari {quota.aiCallsLimit}
        </Label>
        <ProgressBar.Track>
          <ProgressBar.Fill />
        </ProgressBar.Track>
      </ProgressBar>

      {exhausted && (
        <p className="mt-4 text-xs font-medium text-[var(--color-on-surface)]">
          Kuota sesi hari ini habis. Gunakan Sesi Contoh untuk tetap berlatih.
        </p>
      )}
    </Card>
  );
}
