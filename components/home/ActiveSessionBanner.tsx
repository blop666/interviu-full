"use client";

import Link from "next/link";
import { Card } from "@heroui/react";
import { Rewind } from "iconoir-react";
import type { HomeSummaryDTO } from "@/types/home";

export function ActiveSessionBanner({
  session,
}: {
  session: NonNullable<HomeSummaryDTO["activeSession"]>;
}) {
  return (
    <Card className="rounded-2xl border border-[var(--color-primary)]/25 bg-[var(--color-surface-tint)]/70 p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-[var(--color-secondary)]">Sesi Berjalan</p>
          <p className="mt-1 font-serif-display text-lg text-[var(--color-on-surface)]">
            Ada sesi yang belum Anda selesaikan
          </p>
          <p className="mt-1 text-xs text-[var(--color-secondary)] tabular-nums">
            {session.targetLang} ·{" "}
            {session.mode === "simulation" ? "Mode Simulasi" : "Mode Latihan"} · Giliran{" "}
            {session.currentTurn}/6
          </p>
        </div>
        <Link
          href={`/room/${session.id}`}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
        >
          <Rewind className="h-4 w-4" aria-hidden="true" />
          Lanjutkan Wawancara
        </Link>
      </div>
    </Card>
  );
}
