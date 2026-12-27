"use client";

import { useState } from "react";
import { Button } from "@heroui/react";
import { ReportAnalysisLoading } from "@/components/report/ReportDashboardView";

/**
 * Halaman preview internal untuk melihat trace report tanpa membuat sesi
 * wawancara baru. Route ini tidak memanggil API dan tidak menyimpan data.
 */
export default function ReportTracePreviewPage() {
  const [isComplete, setIsComplete] = useState(false);

  return (
    <div className="space-y-3">
      <div className="card-flat flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[.14em] text-[var(--color-primary)]">
            Internal preview
          </p>
          <h1 className="mt-1 font-serif-display text-xl text-[var(--color-on-surface)]">
            Report AI Trace
          </h1>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            Preview visual saja — halaman ini tidak menjalankan sesi atau request AI.
          </p>
        </div>
        <Button
          type="button"
          variant="tertiary"
          onPress={() => setIsComplete((value) => !value)}
          className="min-h-[40px] rounded-full text-xs"
        >
          {isComplete ? "Lihat proses berjalan" : "Simulasikan selesai"}
        </Button>
      </div>

      <ReportAnalysisLoading
        isComplete={isComplete}
        reportHref="/history"
      />
    </div>
  );
}
