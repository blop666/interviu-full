"use client";

import { useState } from "react";
import { AlertDialog, Button, Card, Skeleton, Switch, Tabs } from "@heroui/react";
import { Trash } from "iconoir-react";
import {
  useDeleteLanguageNote,
  useLanguageNotes,
  useUpdateLanguageNote,
} from "@/hooks/use-language-notes";
import type { LanguageNoteDTO, TargetLang } from "@/types/profile";

const CATEGORY_LABEL: Record<LanguageNoteDTO["category"], string> = {
  grammar: "Tata Bahasa",
  vocabulary: "Kosakata",
  register: "Register",
  pronunciation: "Pengucapan",
  content: "Isi Jawaban",
};

export function LanguageNotesManager({ userId }: { userId: string }) {
  const [selectedLang, setSelectedLang] = useState<"all" | TargetLang>("all");
  const [deleteTarget, setDeleteTarget] = useState<LanguageNoteDTO | null>(null);

  const filterLang = selectedLang === "all" ? undefined : selectedLang;
  const { data, isLoading } = useLanguageNotes(userId, filterLang);
  const updateNote = useUpdateLanguageNote(userId);
  const deleteNote = useDeleteLanguageNote(userId);

  const notes = data?.items ?? [];

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteNote.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
      <div className="mb-4">
        <h2 className="font-serif-display text-xl text-[var(--color-on-surface)]">
          Catatan Bahasa Pribadi
        </h2>
        <p className="mt-1 text-xs text-[var(--color-secondary)]">
          Pola kelemahan berulang yang diingat agent untuk sesi latihan berikutnya.
        </p>
      </div>

      <Tabs
        selectedKey={selectedLang}
        onSelectionChange={(k) => setSelectedLang(k as "all" | TargetLang)}
      >
        <Tabs.ListContainer>
          <Tabs.List aria-label="Filter bahasa catatan" className="mb-4">
            <Tabs.Tab id="all">Semua</Tabs.Tab>
            <Tabs.Tab id="en-US">Inggris</Tabs.Tab>
            <Tabs.Tab id="de-DE">Jerman</Tabs.Tab>
            <Tabs.Tab id="ja-JP">Jepang</Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      ) : notes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-mist)]/40 p-6 text-center">
          <p className="text-sm font-medium text-[var(--color-on-surface)]">
            {selectedLang === "all"
              ? "Belum ada catatan bahasa pribadi."
              : "Tidak ada catatan untuk bahasa ini."}
          </p>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            Catatan akan terkumpul otomatis setelah Anda menyelesaikan sesi wawancara.
          </p>
          {selectedLang !== "all" && (
            <Button
              variant="outline"
              onPress={() => setSelectedLang("all")}
              className="mt-3 min-h-[40px] rounded-full text-xs"
            >
              Lihat Semua Bahasa
            </Button>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li
              key={note.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/35 p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--color-surface-tint)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-primary)]">
                    {CATEGORY_LABEL[note.category]}
                  </span>
                  <span className="text-xs text-[var(--color-secondary)]">
                    {note.targetLang} ·{" "}
                    <span className="tabular-nums">{note.frequency}x</span> muncul
                  </span>
                </div>
                <p className="text-sm font-medium text-[var(--color-on-surface)]">
                  {note.pattern}
                </p>
                <p className="text-xs text-[var(--color-secondary)]">
                  {note.explanationId}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <Switch
                  isSelected={note.isActive}
                  onChange={(checked) =>
                    updateNote.mutate({ noteId: note.id, isActive: checked })
                  }
                  aria-label={`Aktifkan catatan ${note.pattern}`}
                >
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                </Switch>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(note)}
                  aria-label={`Hapus catatan ${note.pattern}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--color-secondary)] transition-colors hover:bg-red-50 hover:text-red-700"
                >
                  <Trash className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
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
                  Hapus catatan bahasa?
                </AlertDialog.Heading>
              </AlertDialog.Header>
              <AlertDialog.Body className="mt-2 text-sm text-[var(--color-secondary)]">
                Agent tidak akan lagi mengingat pola <strong>{deleteTarget?.pattern}</strong> pada
                sesi berikutnya.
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
                  isDisabled={deleteNote.isPending}
                  className="min-h-[40px] rounded-full"
                >
                  {deleteNote.isPending ? "Menghapus..." : "Hapus"}
                </Button>
              </AlertDialog.Footer>
            </AlertDialog.Dialog>
          </AlertDialog.Container>
        </AlertDialog.Backdrop>
      </AlertDialog>
    </Card>
  );
}
