"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertDialog, Button, Card, Skeleton, Tabs } from "@heroui/react";
import { Plus, Trash } from "iconoir-react";
import { useMe } from "@/hooks/use-auth";
import { useDeleteSession, useSessionsHistory } from "@/hooks/use-home";
import type { SessionListItemDTO } from "@/types/home";

const STATUS_BADGE: Record<SessionListItemDTO["status"], string> = {
  completed: "Selesai",
  partial: "Parsial",
  in_progress: "Berjalan",
  draft: "Draf",
  abandoned: "Dibatalkan",
};

export default function HistoryPage() {
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";

  const [langFilter, setLangFilter] = useState<string>("all");
  const [deleteTarget, setDeleteTarget] = useState<SessionListItemDTO | null>(null);

  const { data, isLoading } = useSessionsHistory(userId, {
    targetLang: langFilter === "all" ? undefined : langFilter,
  });
  const deleteSession = useDeleteSession(userId);

  const items = data?.items ?? [];

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteSession.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
            Riwayat Sesi Wawancara
          </h1>
          <p className="mt-1 text-sm text-[var(--color-secondary)]">
            Tinjau kembali laporan latihan Anda atau lanjutkan sesi yang masih berjalan.
          </p>
        </div>
        <Link
          href="/setup"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white hover:bg-[var(--color-primary-hover)]"
        >
          <Plus className="h-4 w-4" />
          Sesi Baru
        </Link>
      </div>

      <Tabs
        selectedKey={langFilter}
        onSelectionChange={(k) => setLangFilter(String(k))}
      >
        <Tabs.ListContainer>
          <Tabs.List aria-label="Filter bahasa riwayat">
            <Tabs.Tab id="all">Semua Bahasa</Tabs.Tab>
            <Tabs.Tab id="en-US">Inggris</Tabs.Tab>
            <Tabs.Tab id="de-DE">Jerman</Tabs.Tab>
            <Tabs.Tab id="ja-JP">Jepang</Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : items.length === 0 ? (
        <Card className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--color-on-surface)]">
            {langFilter === "all"
              ? "Belum ada riwayat sesi wawancara."
              : "Tidak ada sesi yang cocok dengan filter bahasa ini."}
          </p>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            {langFilter === "all"
              ? "Mulai sesi latihan pertama Anda untuk melihat skor dan umpan balik."
              : "Coba ubah filter bahasa atau mulai sesi baru."}
          </p>
          <div className="mt-4 flex justify-center">
            {langFilter !== "all" ? (
              <Button
                variant="outline"
                onPress={() => setLangFilter("all")}
                className="min-h-[40px] rounded-full text-xs"
              >
                Reset Filter
              </Button>
            ) : (
              <Link
                href="/setup"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white"
              >
                Mulai Latihan Pertama
              </Link>
            )}
          </div>
        </Card>
      ) : (
        <ul className="space-y-3">
          {items.map((session) => {
            const href =
              session.status === "in_progress"
                ? `/room/${session.id}`
                : `/report/${session.id}`;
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
                      {STATUS_BADGE[session.status]}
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
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(session)}
                    aria-label={`Hapus sesi ${session.id}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-secondary)] hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <AlertDialog
        isOpen={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialog.Backdrop>
          <AlertDialog.Container>
            <AlertDialog.Dialog className="mx-4 max-w-sm rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <AlertDialog.Header>
                <AlertDialog.Heading className="font-serif-display text-lg text-[var(--color-on-surface)]">
                  Hapus riwayat sesi?
                </AlertDialog.Heading>
              </AlertDialog.Header>
              <AlertDialog.Body className="mt-2 text-sm text-[var(--color-secondary)]">
                Seluruh jawaban dan laporan pada sesi ini akan dihapus permanen.
              </AlertDialog.Body>
              <AlertDialog.Footer className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="tertiary"
                  onPress={() => setDeleteTarget(null)}
                  className="min-h-[40px] rounded-full"
                >
                  Batal
                </Button>
                <Button
                  variant="danger"
                  onPress={handleConfirmDelete}
                  isDisabled={deleteSession.isPending}
                  className="min-h-[40px] rounded-full"
                >
                  {deleteSession.isPending ? "Menghapus..." : "Hapus"}
                </Button>
              </AlertDialog.Footer>
            </AlertDialog.Dialog>
          </AlertDialog.Container>
        </AlertDialog.Backdrop>
      </AlertDialog>
    </div>
  );
}
