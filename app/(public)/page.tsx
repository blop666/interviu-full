import Link from "next/link";
import { Card } from "@heroui/react";
import { Eye, Lock, Microphone, QuoteMessage, Translate } from "iconoir-react";
import { Wordmark } from "@/components/layout/Wordmark";

const LANGUAGE_CARDS = [
  {
    code: "en-US",
    label: "Inggris",
    opening: "Could you tell me about a project you built recently?",
    focus: "Kejelasan alur STAR & kosakata kerja",
  },
  {
    code: "de-DE",
    label: "Jerman",
    opening: "Könnten Sie mir etwas über Ihre bisherigen Erfahrungen erzählen?",
    focus: "Ketepatan register formal (Sie) & struktur kalimat",
  },
  {
    code: "ja-JP",
    label: "Jepang",
    opening: "これまでの経験について、簡単に教えていただけますか。",
    focus: "Penggunaan keigo dasar & kesopanan wawancara",
    isJp: true,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-on-surface)]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Wordmark href="/" />
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/contoh"
              className="hidden min-h-[44px] items-center rounded-full px-4 text-sm font-medium text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-surface-mist)] hover:text-[var(--color-on-surface)] sm:inline-flex"
            >
              Sesi Contoh
            </Link>
            <Link
              href="/privacy"
              className="hidden min-h-[44px] items-center rounded-full px-4 text-sm font-medium text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-surface-mist)] hover:text-[var(--color-on-surface)] md:inline-flex"
            >
              Privasi
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--color-primary)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              Masuk
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
        <div className="rounded-3xl bg-gradient-to-b from-[var(--color-surface-tint)]/70 to-[var(--color-surface-mist)]/50 p-6 sm:p-10 lg:p-14">
          <div className="max-w-2xl">
            <h1 className="font-serif-display text-3xl leading-[1.08] tracking-tight text-[var(--color-on-surface)] sm:text-5xl">
              Latihan wawancara kerja bahasa asing tanpa takut salah.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-secondary)] sm:text-lg">
              Unggah CV Anda, berlatih 6 pertanyaan wawancara dalam Bahasa Inggris, Jerman, atau
              Jepang, lalu terima umpan balik dua jalur (Isi &amp; Bahasa) berbahasa Indonesia yang
              menunjukkan bukti kutipan jawaban Anda.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/register"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--color-primary)] px-6 text-sm font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]"
              >
                Mulai Latihan Gratis
              </Link>
              <Link
                href="/contoh"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-6 text-sm font-medium text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-mist)]"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                Lihat Sesi Contoh
              </Link>
            </div>
          </div>

          {/* 3 Language Opening Preview Panels */}
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {LANGUAGE_CARDS.map((lang) => (
              <Card
                key={lang.code}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-primary)]">
                    <Translate className="h-4 w-4" aria-hidden="true" />
                    {lang.label}
                  </span>
                  <span className="rounded-full bg-[var(--color-surface-mist)] px-2.5 py-0.5 text-xs text-[var(--color-secondary)]">
                    {lang.code}
                  </span>
                </div>
                <p
                  className={`mt-3 text-sm font-medium leading-relaxed text-[var(--color-on-surface)] ${
                    lang.isJp ? "font-jp" : ""
                  }`}
                >
                  &ldquo;{lang.opening}&rdquo;
                </p>
                <p className="mt-3 text-xs text-[var(--color-secondary)]">{lang.focus}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Value Pillars (Asymmetric Narrative) */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl bg-[var(--color-cream)] p-6 lg:col-span-5 lg:p-8">
            <QuoteMessage className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
            <h2 className="mt-4 font-serif-display text-2xl text-[var(--color-on-surface)]">
              Umpan balik yang jujur dan bisa diverifikasi.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-secondary)]">
              Setiap koreksi bahasa wajib mengutip kalimat asli yang benar-benar Anda ucapkan atau
              tulis. Skor Isi dan Bahasa dihitung terpisah agar Anda tahu persis apa yang perlu
              diperbaiki.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <Microphone className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-[var(--color-on-surface)]">
                Mode Simulasi &amp; Latihan
              </h3>
              <p className="mt-1.5 text-sm text-[var(--color-secondary)]">
                Pilih Mode Latihan untuk kerangka jawaban dari fakta CV dan evaluasi langsung, atau
                Mode Simulasi untuk menguji kesiapan penuh.
              </p>
            </Card>

            <Card className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <Lock className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-[var(--color-on-surface)]">
                Privasi Terkendali
              </h3>
              <p className="mt-1.5 text-sm text-[var(--color-secondary)]">
                Berkas CV dan rekaman suara tidak pernah disimpan. Hanya teks yang diproses, dan
                seluruh data dapat dihapus permanen kapan saja.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[var(--color-on-surface)] px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <Wordmark href="/" tone="light" />
            <p className="mt-2 text-xs text-[var(--color-surface-tint)]/80">
              Lawan latihan wawancara kerja bahasa asing untuk pelajar dan lulusan baru Indonesia.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-[var(--color-surface-tint)]">
            <Link href="/contoh" className="hover:underline">
              Sesi Contoh
            </Link>
            <Link href="/privacy" className="hover:underline">
              Privasi &amp; Cara Kerja
            </Link>
            <Link href="/login" className="hover:underline">
              Masuk
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
