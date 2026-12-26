"use client";

import { useRef, useState } from "react";
import { AlertDialog, Button, Card } from "@heroui/react";
import { Page, Plus, Trash } from "iconoir-react";
import { useDeleteDocument, useUploadDocument } from "@/hooks/use-documents";
import type { DocumentDTO } from "@/types/document";

interface SupportingDocsListProps {
  userId: string;
  items: DocumentDTO[];
}

export function SupportingDocsList({ userId, items }: SupportingDocsListProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentDTO | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const uploadDoc = useUploadDocument(userId);
  const deleteDoc = useDeleteDocument(userId);
  const limitReached = items.length >= 3;

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    try {
      await uploadDoc.mutateAsync({ file, kind: "supporting" });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menambah dokumen pendukung."
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteDoc.mutateAsync(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <Card className="card-flat motion-safe:animate-[interviu-ai-enter_420ms_cubic-bezier(.23,1,.32,1)_both] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--color-on-surface)]">
            Dokumen Pendukung (Opsional, maks. 3)
          </h3>
          <p className="text-xs text-[var(--color-secondary)]">
            Misalnya ringkasan proyek, sertifikat, atau portofolio teks.
          </p>
        </div>

        <div>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            className="hidden"
            onChange={(e) => handleUpload(e.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            isDisabled={limitReached || uploadDoc.isPending}
            onPress={() => inputRef.current?.click()}
            className="min-h-[40px] rounded-full border-[var(--color-border)] text-xs font-medium transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-tint)]"
          >
            <Plus className="h-4 w-4" />
            {limitReached ? "Maksimal 3 Tercapai" : "Tambah Dokumen"}
          </Button>
        </div>
      </div>

      {errorMsg && (
        <p className="mt-2 text-xs text-red-700" role="alert">
          {errorMsg}
        </p>
      )}

      {items.length > 0 && (
        <ul className="mt-3 space-y-2">
          {items.map((doc, index) => (
            <li
              key={doc.id}
              className="flex items-center justify-between gap-2 rounded-xl bg-[var(--color-surface-mist)]/40 px-3 py-2 motion-safe:animate-[interviu-ai-enter_300ms_cubic-bezier(.23,1,.32,1)_both]"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <Page className="h-4 w-4 shrink-0 text-[var(--color-secondary)]" />
                <span className="truncate text-xs font-medium text-[var(--color-on-surface)]">
                  {doc.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(doc)}
                aria-label={`Hapus dokumen ${doc.title}`}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--color-secondary)] transition-colors hover:bg-red-50 hover:text-red-700"
              >
                <Trash className="h-4 w-4" />
              </button>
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
            <AlertDialog.Dialog className="mx-4 max-w-sm card-flat p-6">
              <AlertDialog.Header>
                <AlertDialog.Heading className="font-serif-display text-lg text-[var(--color-on-surface)]">
                  Hapus dokumen?
                </AlertDialog.Heading>
              </AlertDialog.Header>
              <AlertDialog.Body className="mt-2 text-sm text-[var(--color-secondary)]">
                Dokumen <strong>{deleteTarget?.title}</strong> akan dihapus permanen dari sesi ini.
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
                  onPress={confirmDelete}
                  isDisabled={deleteDoc.isPending}
                  className="min-h-[40px] rounded-full"
                >
                  {deleteDoc.isPending ? "Menghapus..." : "Hapus"}
                </Button>
              </AlertDialog.Footer>
            </AlertDialog.Dialog>
          </AlertDialog.Container>
        </AlertDialog.Backdrop>
      </AlertDialog>
    </Card>
  );
}
