import Link from "next/link";
import { ArrowLeft } from "iconoir-react";
import { ThinkingOrbsDemo } from "@/components/demo/thinking-orbs-demo";

export const metadata = {
  title: "Thinking Orbs — Galeri Status Agent | InterviU",
  robots: { index: false, follow: false },
};

export default function OrbsPage() {
  return (
    <main className="min-h-screen bg-[var(--color-background)] px-4 py-10 text-[var(--color-on-surface)]">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full text-xs font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface-mist)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Beranda
        </Link>
        <h1 className="mt-4 font-serif-display text-2xl">Thinking Orbs</h1>
        <p className="mt-1 text-sm text-[var(--color-secondary)]">
          Galeri look status agent. Dipakai sebagai tanda suara di Ruang Wawancara.
        </p>
        <div className="card-flat mt-6 p-6">
          <ThinkingOrbsDemo />
        </div>
      </div>
    </main>
  );
}
