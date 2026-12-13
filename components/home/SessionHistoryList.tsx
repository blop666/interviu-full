"use client";

import Link from "next/link";
import { Button } from "@heroui/react";
import { Trash } from "iconoir-react";
import type { SessionListItemDTO } from "@/types/home";

const STATUS_LABEL: Record<SessionListItemDTO["status"], string> = {
  completed: "Selesai",
  partial: "Parsial",
  in_progress: "Berjalan",
  draft: "Draf",
  abandoned: "Dibatalkan",
};

export function SessionHistoryList({
  sessions,
  onDelete,
}: {
  sessions: SessionListItemDTO[];
  onDelete: (session: SessionListItemDTO) => void;
}) {
  return (
    <ul className="space-y-3">
      {sessions.map((session) => {
        const href = session.status === "in_progress" ? `/room/${session.id}` : `/report/${session.id}`;
        return (
          <li
            key={session.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[var(--color-surface-tint)] px-2.5 py-0.5 font-medium text-[var(--color-primary)]">
                  {session.targetLang}
                </span>
                <span className="rounded-full bg-[var(--color-surface-mist)] px-2.5 py-0.5 text-[var(--color-secondary)]">
                  {STATUS_LABEL[session.status]}
                </span>
                <span className="text-[var(--color-secondary)] tabular-nums">
                  Giliran {session.currentTurn}/6
                </span>
              </div>
              <p className="text-xs text-[var(--color-secondary)]">
                {new Date(session.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}{" "}
                · {session.mode === "practice" ? "Mode Latihan" : "Mode Simulasi"}
              </p>
              {session.contentScore !== null && session.languageScore !== null && (
                <p className="text-xs font-medium text-[var(--color-on-surface)] tabular-nums">
                  Isi: {session.contentScore} · Bahasa: {session.languageScore}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                href={href}
                className="inline-flex min-h-[40px] items-center rounded-full border border-[var(--color-border)] px-4 text-xs font-medium text-[var(--color-on-surface)] hover:bg-[var(--color-surface-mist)]"
              >
                {session.status === "in_progress" ? "Lanjutkan" : "Lihat Laporan"}
              </Link>
              <Button
                type="button"
                variant="ghost"
                isIconOnly
                onPress={() => onDelete(session)}
                aria-label={`Hapus sesi ${session.id}`}
                className="h-10 w-10 rounded-full text-[var(--color-secondary)] hover:text-[var(--color-on-surface)]"
              >
                <Trash className="h-4 w-4" />
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
