"use client";

import { useEffect } from "react";
import { Button, Card } from "@heroui/react";
import { Refresh, WarningTriangle } from "iconoir-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled UI error:", error.message);
  }, [error]);

  return (
    <main className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
          <WarningTriangle className="h-6 w-6" />
        </div>
        <h1 className="font-serif-display text-2xl text-[var(--color-on-surface)]">
          Terjadi kendala sementara
        </h1>
        <p className="mt-2 text-sm text-[var(--color-secondary)]">
          Halaman mengalami gangguan saat dimuat. Data yang sudah tersimpan tetap aman.
        </p>
        <div className="mt-6 flex justify-center">
          <Button
            variant="primary"
            onPress={reset}
            className="min-h-[44px] rounded-full bg-[var(--color-primary)] text-white"
          >
            <Refresh className="h-4 w-4" />
            Coba Muat Ulang
          </Button>
        </div>
      </Card>
    </main>
  );
}
