import type { ReactNode } from "react";
import Link from "next/link";
import { Card } from "@heroui/react";
import { ArrowLeft } from "iconoir-react";
import { Wordmark } from "@/components/layout/Wordmark";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[var(--color-surface-tint)]/55 via-[var(--color-background)] to-[var(--color-surface-mist)]/50 px-4 py-8">
      <div className="mb-6 flex w-full max-w-md items-center justify-between">
        <Wordmark href="/" />
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-surface-mist)] hover:text-[var(--color-on-surface)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Beranda
        </Link>
      </div>

      <Card className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-soft)] sm:p-7">
        <div className="mb-5">
          <h1 className="font-serif-display text-2xl text-[var(--color-on-surface)]">
            {title}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-secondary)]">
            {subtitle}
          </p>
        </div>
        {children}
      </Card>
    </main>
  );
}
