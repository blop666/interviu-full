"use client";

import UsageMeter from "@/components/ui/usage-meter";
import type { HomeSummaryDTO } from "@/types/home";

export function QuotaSummaryCard({ quota }: { quota: HomeSummaryDTO["quota"] }) {
  const exhausted = quota.sessionsUsed >= quota.sessionsLimit;

  return (
    <div className="surface-shell p-2.5 sm:p-3">
      <div className="surface-inner-card p-3.5 sm:p-4">
        <UsageMeter
          label="Kuota hari ini (WIB)"
          limit={quota.sessionsLimit}
          unit="sesi"
          decimals={0}
          segments={[
            {
              id: "sessions",
              label: "Sesi terpakai",
              value: quota.sessionsUsed,
            },
          ]}
          freeLabel="Sisa sesi"
          overLabel="Melebihi batas"
          nearLabel="Hampir habis"
          freeBadgeSuffix="tersisa"
          overBadgeSuffix="melebihi"
          captionOfLabel="dari"
          captionUsedSuffix="terpakai"
          captionFreeSuffix="tersisa"
          captionOverSuffix="melebihi batas"
        />

        <div className="mt-2.5 flex items-center justify-between border-t border-[var(--color-border-subtle)] pt-2 text-xs">
          <span className="font-medium text-[var(--color-secondary)]">Panggilan AI hari ini</span>
          <span className="font-semibold text-[var(--color-on-surface)] tabular-nums">
            {quota.aiCallsUsed} / {quota.aiCallsLimit}
          </span>
        </div>

        {exhausted && (
          <p className="mt-2 text-xs font-medium text-[var(--color-on-surface)]">
            Kuota sesi hari ini habis. Gunakan Sesi Contoh untuk tetap berlatih.
          </p>
        )}
      </div>
    </div>
  );
}
