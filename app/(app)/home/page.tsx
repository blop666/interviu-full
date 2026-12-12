"use client";

import Link from "next/link";
import { Card } from "@heroui/react";
import { Compass, Play, Plus } from "iconoir-react";
import { useMe } from "@/hooks/use-auth";
import { LanguageNotesManager } from "@/components/prof/LanguageNotesManager";

export default function HomePage() {
  const { data: meData } = useMe();
  const user = meData?.user;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
            Halo, {user?.name ?? "Peserta"}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-secondary)]">
            Siap berlatih wawancara kerja bahasa asing hari ini?
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/setup"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            <Plus className="h-4 w-4" />
            Mulai Latihan Baru
          </Link>
          <Link
            href="/contoh"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 text-sm font-medium text-[var(--color-on-surface)] hover:bg-[var(--color-surface-mist)]"
          >
            <Play className="h-4 w-4" />
            Sesi Contoh
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <p className="text-xs font-medium text-[var(--color-secondary)]">
            Kuota Latihan Hari Ini (WIB)
          </p>
          <p className="mt-2 font-serif-display text-2xl text-[var(--color-on-surface)] tabular-nums">
            0 / 3 sesi
          </p>
          <p className="mt-1 text-xs text-[var(--color-secondary)]">
            Mode Stub FE aktif — terhubung penuh setelah endpoint BE `OPS` &amp; `HOME` live.
          </p>
        </Card>

        <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-cream)]/60 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[var(--color-on-surface)]">
                Belum punya target lowongan?
              </p>
              <p className="mt-1 text-xs text-[var(--color-secondary)]">
                Unggah CV Anda dan lihat rekomendasi posisi magang atau kerja pemula yang relevan.
              </p>
            </div>
            <Compass className="h-5 w-5 shrink-0 text-[var(--color-primary)]" />
          </div>
          <Link
            href="/career"
            className="mt-4 inline-flex min-h-[40px] items-center text-xs font-medium text-[var(--color-primary)] hover:underline"
          >
            Buka Arah Karier →
          </Link>
        </Card>
      </div>

      {user && <LanguageNotesManager userId={user.id} />}
    </div>
  );
}
