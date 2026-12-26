"use client";

import { useRef, useState } from "react";
import { Button, Card, Input, Tabs, TextArea, TextField, Label } from "@heroui/react";
import { Check, Page, Upload, WarningTriangle } from "iconoir-react";
import { usePasteDocument, useUploadDocument } from "@/hooks/use-documents";
import { ApiClientError } from "@/types/api";
import type { DocumentDTO } from "@/types/document";
import { AiProcessingPipeline } from "@/components/ui/spectrum-ai";

interface CvUploadPanelProps {
  userId: string;
  currentCv: DocumentDTO | null;
}

const MAX_FILE_BYTES = 4 * 1024 * 1024;
const ALLOWED_EXT = [".pdf", ".docx", ".txt"];

export function CvUploadPanel({ userId, currentCv }: CvUploadPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<"upload" | "paste">("upload");
  const [isDragging, setIsDragging] = useState(false);
  const [pasteTitle, setPasteTitle] = useState("");
  const [rawText, setRawText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showProcessingPipeline, setShowProcessingPipeline] = useState(false);
  /**
   * Keempat tahap pemrosesan CV sudah selesai ditampilkan.
   * Badge "CV siap" baru muncul setelah tahap terakhir benar-benar tampil.
   */
  const [extractionStagesDone, setExtractionStagesDone] = useState(true);

  const uploadDoc = useUploadDocument(userId);
  const pasteDoc = usePasteDocument(userId);
  const isPending = uploadDoc.isPending || pasteDoc.isPending;

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);

    const lower = file.name.toLowerCase();
    const hasAllowedExt = ALLOWED_EXT.some((ext) => lower.endsWith(ext));
    if (!hasAllowedExt) {
      setErrorMsg("Format berkas harus PDF, DOCX, atau TXT.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg("Ukuran berkas melebihi 4 MB. Kompres berkas atau tempel teks CV.");
      return;
    }

    try {
      setExtractionStagesDone(false);
      setShowProcessingPipeline(true);
      await uploadDoc.mutateAsync({ file, kind: "cv" });
    } catch (err) {
      if (err instanceof ApiClientError && err.code === "EXTRACTION_FAILED") {
        setShowProcessingPipeline(false);
        setExtractionStagesDone(true);
        setErrorMsg(
          "Berkas tidak terbaca (kemungkinan hasil scan gambar). Silakan tempel teks CV Anda di sini."
        );
        setActiveTab("paste");
        return;
      }
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengunggah berkas CV."
      );
      setShowProcessingPipeline(false);
      setExtractionStagesDone(true);
    }
  };

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmed = rawText.trim();
    if (trimmed.length < 50 || trimmed.length > 60_000) {
      setErrorMsg("Teks CV minimal 50 karakter dan maksimal 60.000 karakter.");
      return;
    }
    try {
      setExtractionStagesDone(false);
      setShowProcessingPipeline(true);
      await pasteDoc.mutateAsync({
        kind: "cv",
        title: pasteTitle.trim() || "CV Tempel",
        rawText: trimmed,
      });
    } catch (err) {
      setShowProcessingPipeline(false);
      setExtractionStagesDone(true);
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan teks CV."
      );
    }
  };

  return (
    <Card className="card-flat p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-serif-display text-xl text-[var(--color-on-surface)]">
            1. Unggah CV Anda
          </h2>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            Hanya teks yang disimpan. Berkas asli langsung dibuang setelah diekstrak.
          </p>
        </div>
        {currentCv && !isPending && extractionStagesDone && (
          <span className="motion-safe:animate-[interviu-ai-pop_260ms_cubic-bezier(.23,1,.32,1)_both] inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <Check className="h-3.5 w-3.5 motion-safe:animate-[interviu-ai-pop_260ms_cubic-bezier(.23,1,.32,1)_both]" aria-hidden="true" />
            CV siap
          </span>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          <WarningTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <Tabs
        selectedKey={activeTab}
        onSelectionChange={(k) => setActiveTab(k as "upload" | "paste")}
      >
        <Tabs.ListContainer>
          <Tabs.List aria-label="Metode input CV" className="mb-4">
            <Tabs.Tab id="upload">Unggah Berkas</Tabs.Tab>
            <Tabs.Tab id="paste">Tempel Teks</Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>

        <Tabs.Panel id="upload">
          <div
            role="button"
            tabIndex={0}
            aria-label="Pilih atau seret berkas CV PDF, DOCX, atau TXT"
            onClick={() => !isPending && fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !isPending) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (!isPending) handleFileSelected(e.dataTransfer.files[0]);
            }}
            className={`group relative flex min-h-[156px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-5 text-center transition-[border-color,background-color,transform,box-shadow] duration-300 ${
              isDragging
                ? "scale-[1.01] border-[var(--color-primary)] bg-[var(--color-surface-tint)]/70 shadow-[0_16px_36px_-24px_rgba(57,48,184,.75)]"
                : "border-[var(--color-border)] bg-[var(--color-surface-mist)]/40 hover:-translate-y-0.5 hover:border-[var(--color-primary)]/60 hover:bg-[var(--color-surface-tint)]/35"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt"
              className="hidden"
              onChange={(e) => handleFileSelected(e.target.files?.[0])}
            />
            <span className="pointer-events-none absolute inset-x-8 top-0 h-px overflow-hidden bg-gradient-to-r from-transparent via-[var(--color-primary)]/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-primary)] shadow-sm transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110">
              <Upload className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </div>
            <p className="mt-3 text-sm font-medium text-[var(--color-on-surface)]">
              Seret CV ke sini atau klik untuk memilih berkas
            </p>
            <p className="mt-1 text-xs text-[var(--color-secondary)]">
              Format PDF, DOCX, atau TXT · Maksimal 4 MB
            </p>
          </div>

        </Tabs.Panel>

        <Tabs.Panel id="paste">
          <form onSubmit={handlePasteSubmit} className="space-y-3">
            <TextField>
              <Label className="text-xs font-medium text-[var(--color-on-surface)]">
                Judul dokumen (opsional)
              </Label>
              <Input
                type="text"
                value={pasteTitle}
                onChange={(e) => setPasteTitle(e.target.value)}
                placeholder="Contoh: CV Magang 2026"
                disabled={isPending}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm"
              />
            </TextField>

            <TextField>
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-[var(--color-on-surface)]">
                  Isi teks CV
                </Label>
                <span className="text-xs text-[var(--color-secondary)] tabular-nums">
                  {rawText.trim().length.toLocaleString("id-ID")} / 60.000
                </span>
              </div>
              <TextArea
                rows={6}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Tempel ringkasan pendidikan, keahlian, dan pengalaman proyek Anda di sini..."
                disabled={isPending}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm"
              />
            </TextField>

            <Button
              type="submit"
              variant="primary"
              isDisabled={isPending || rawText.trim().length < 50}
              className="min-h-[44px] w-full rounded-full bg-[var(--color-primary)] text-sm font-medium text-white"
            >
              {pasteDoc.isPending ? "Menyimpan..." : "Simpan Teks CV"}
            </Button>
          </form>
        </Tabs.Panel>
      </Tabs>

      {/* Pipeline di luar tab supaya jalur unggah berkas dan tempel teks
          memakai tahapan AI yang sama. */}
      {(isPending || showProcessingPipeline) && (
        <div className="mt-3 space-y-2" aria-live="polite">
          <AiProcessingPipeline
            variant="drive"
            isComplete={!isPending}
            onComplete={() => {
              setShowProcessingPipeline(false);
              setExtractionStagesDone(true);
            }}
            className="w-full"
            detail={
              activeTab === "paste"
                ? "Membaca teks CV yang ditempel dan menyiapkan profil..."
                : "Memvalidasi format berkas lalu mengekstrak teks CV..."
            }
            steps={[
              "Menerima berkas CV",
              "Membaca isi dokumen",
              "Menyiapkan profil untuk ditinjau",
            ]}
          />
          <div className="relative h-1 overflow-hidden rounded-full bg-[var(--color-surface-tint)]" aria-hidden="true">
            <span className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-[var(--color-primary)] motion-safe:animate-[interviu-ai-shimmer_1.15s_ease-in-out_infinite]" />
          </div>
        </div>
      )}

      {currentCv && !isPending && extractionStagesDone && (
        <div className="mt-4 rounded-xl bg-[var(--color-surface-mist)]/50 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <Page className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
              <span className="truncate text-sm font-medium text-[var(--color-on-surface)]">
                {currentCv.title}
              </span>
            </div>
            <span className="shrink-0 text-xs text-[var(--color-secondary)] tabular-nums">
              {currentCv.charCount.toLocaleString("id-ID")} karakter
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs text-[var(--color-secondary)]">
            {currentCv.previewText}
          </p>
        </div>
      )}
    </Card>
  );
}
