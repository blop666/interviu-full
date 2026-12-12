import Link from "next/link";
import { Button, Card } from "@heroui/react";
import { Home, WarningTriangle } from "iconoir-react";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-mist)] text-[var(--color-primary)]">
          <WarningTriangle className="h-6 w-6" />
        </div>
        <h1 className="font-serif-display text-2xl text-[var(--color-on-surface)]">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-[var(--color-secondary)]">
          Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link
            href="/home"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            <Home className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <Button variant="outline" className="min-h-[44px] rounded-full">
            <Link href="/contoh">Lihat Sesi Contoh</Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}
