"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Alert,
  AlertDialog,
  Button,
  Card,
  Label,
  ListBox,
  Select,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
} from "@heroui/react";
import { Plus, Refresh } from "iconoir-react";
import { useMe } from "@/hooks/use-auth";
import { useDeleteSession, useSessionsHistory } from "@/hooks/use-home";
import { SessionHistoryList } from "@/components/home/SessionHistoryList";
import type { SessionListItemDTO } from "@/types/home";

const STATUS_OPTIONS = [
  { id: "all", label: "Semua status" },
  { id: "completed", label: "Selesai" },
  { id: "partial", label: "Parsial" },
  { id: "in_progress", label: "Berjalan" },
  { id: "draft", label: "Draf" },
  { id: "abandoned", label: "Dibatalkan" },
];

const LANG_OPTIONS = [
  { id: "all", label: "Semua" },
  { id: "en-US", label: "Inggris" },
  { id: "de-DE", label: "Jerman" },
  { id: "ja-JP", label: "Jepang" },
];

export default function HistoryPage() {
  const { data: meData } = useMe();
  const userId = meData?.user.id ?? "";

  const [langFilter, setLangFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deleteTarget, setDeleteTarget] = useState<SessionListItemDTO | null>(null);

  const {
    data,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useSessionsHistory(userId, {
    targetLang: langFilter === "all" ? undefined : langFilter,
    status: statusFilter === "all" ? undefined : statusFilter,
  });
  const deleteSession = useDeleteSession(userId);

  const items = data?.items ?? [];
  const hasFilter = langFilter !== "all" || statusFilter !== "all";

  const resetFilters = () => {
    setLangFilter("all");
    setStatusFilter("all");
  };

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

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <ToggleButtonGroup
          aria-label="Filter bahasa riwayat"
          selectionMode="single"
          disallowEmptySelection
          isDetached
          size="lg"
          selectedKeys={new Set([langFilter])}
          onSelectionChange={(keys) => {
            const next = [...keys][0];
            if (next !== undefined) setLangFilter(String(next));
          }}
          className="flex-wrap"
        >
          {LANG_OPTIONS.map((option) => (
            <ToggleButton
              key={option.id}
              id={option.id}
              className="rounded-full border border-[var(--color-border)] px-4 text-sm font-medium [--toggle-button-bg:transparent] [--toggle-button-bg-hover:var(--color-surface-mist)] [--toggle-button-bg-pressed:var(--color-surface-mist)] [--toggle-button-fg:var(--color-secondary)] [--toggle-button-bg-selected:var(--color-primary)] [--toggle-button-bg-selected-hover:var(--color-primary-hover)] [--toggle-button-bg-selected-pressed:var(--color-primary-hover)] [--toggle-button-fg-selected:#ffffff]"
            >
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <Select
          aria-label="Filter status sesi"
          value={statusFilter}
          onChange={(key) => setStatusFilter(key === null ? "all" : String(key))}
          className="w-full sm:w-[220px]"
        >
          <Label className="text-xs font-medium text-[var(--color-secondary)]">Status sesi</Label>
          <Select.Trigger className="min-h-[40px] rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {STATUS_OPTIONS.map((option) => (
                <ListBox.Item key={option.id} id={option.id} textValue={option.label}>
                  {option.label}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
      </div>

      {!userId || isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : isError ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Gagal memuat riwayat.</Alert.Title>
            <Alert.Description>
              Daftar sesi tidak dapat dimuat. Silakan coba lagi.
            </Alert.Description>
          </Alert.Content>
          <Button variant="danger" size="sm" onPress={() => refetch()}>
            <Refresh className="h-4 w-4" />
            Coba Lagi
          </Button>
        </Alert>
      ) : items.length === 0 ? (
        <Card className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--color-on-surface)]">
            {hasFilter
              ? "Tidak ada sesi yang cocok dengan filter."
              : "Belum ada riwayat sesi wawancara."}
          </p>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            {hasFilter
              ? "Coba ubah filter atau mulai sesi baru."
              : "Mulai sesi latihan pertama Anda untuk melihat skor dan umpan balik."}
          </p>
          <div className="mt-4 flex justify-center">
            {hasFilter ? (
              <Button
                variant="outline"
                onPress={resetFilters}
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
        <>
          <SessionHistoryList sessions={items} onDelete={setDeleteTarget} />

          {hasNextPage && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                onPress={() => fetchNextPage()}
                isDisabled={isFetchingNextPage}
                className="min-h-[40px] rounded-full text-xs"
              >
                {isFetchingNextPage ? "Memuat..." : "Muat Lebih Banyak"}
              </Button>
            </div>
          )}
        </>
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
