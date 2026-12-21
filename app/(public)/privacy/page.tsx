import Link from "next/link";
import { Accordion, Card } from "@heroui/react";
import { ArrowLeft, ShieldCheck } from "iconoir-react";
import { Wordmark } from "@/components/layout/Wordmark";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-on-surface)]">
      <header className="sticky top-0 z-30 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Wordmark href="/" />
          <Link
            href="/home"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface-mist)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-tint)] text-[var(--color-primary)]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-serif-display text-2xl text-[var(--color-on-surface)] sm:text-3xl">
              Privasi &amp; Cara Kerja InterviU
            </h1>
            <p className="mt-1 text-sm text-[var(--color-secondary)]">
              Transparansi data, cara kerja AI agent, serta atribusi pustaka terbuka.
            </p>
          </div>
        </div>

      <Card className="card-tinted p-5 sm:p-6">
          <h2 className="font-serif-display text-lg text-[var(--color-on-surface)]">
            Data yang Disimpan vs Tidak Disimpan
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-[var(--color-surface-mist)]/60 p-4 text-xs leading-relaxed">
              <p className="font-semibold text-[var(--color-on-surface)]">Yang Disimpan:</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[var(--color-secondary)]">
                <li>Teks hasil ekstraksi CV &amp; profil terstruktur</li>
                <li>Teks pertanyaan, jawaban, serta hasil evaluasi</li>
                <li>Catatan Bahasa Pribadi (dapat diedit/dihapus)</li>
              </ul>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs leading-relaxed">
              <p className="font-semibold text-emerald-900">Tidak Pernah Disimpan:</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-emerald-800">
                <li>Berkas PDF/DOCX asli CV Anda</li>
                <li>Rekaman audio suara mikrofon Anda</li>
                <li>Inferensi kepribadian atau demografi</li>
              </ul>
            </div>
          </div>
        </Card>

        <Accordion className="space-y-3">
          <Accordion.Item
            id="how-ai-works"
            className="card-flat px-5 py-3"
          >
            <Accordion.Heading>
              <Accordion.Trigger className="flex w-full items-center justify-between py-2 text-left text-sm font-semibold text-[var(--color-on-surface)]">
                <span>Bagaimana AI Menilai Jawaban &amp; Memverifikasi Kutipan?</span>
                <Accordion.Indicator />
              </Accordion.Trigger>
            </Accordion.Heading>
            <Accordion.Panel>
              <Accordion.Body className="pt-2 text-xs leading-relaxed text-[var(--color-secondary)]">
                Evaluasi dipisah menjadi dua jalur (Isi dan Bahasa). Setiap koreksi bahasa wajib
                mengutip kalimat yang terbukti ada di jawaban asli Anda. Perhitungan skor akhir
                dilakukan di kode deterministik, bukan oleh LLM, dan bersifat estimasi latihan.
              </Accordion.Body>
            </Accordion.Panel>
          </Accordion.Item>

          <Accordion.Item
            id="attributions"
            className="card-flat px-5 py-3"
          >
            <Accordion.Heading>
              <Accordion.Trigger className="flex w-full items-center justify-between py-2 text-left text-sm font-semibold text-[var(--color-on-surface)]">
                <span>Atribusi Pustaka Terbuka &amp; Referensi Desain</span>
                <Accordion.Indicator />
              </Accordion.Trigger>
            </Accordion.Heading>
            <Accordion.Panel>
              <Accordion.Body className="space-y-2 pt-2 text-xs leading-relaxed text-[var(--color-secondary)]">
                <p>
                  • Maskot interaktif menggunakan pustaka{" "}
                  <strong className="text-[var(--color-on-surface)]">robot-heads</strong> (lisensi
                  MIT).
                </p>
                <p>
                  • Maskot di Ruang Wawancara menggunakan pustaka{" "}
                  <strong className="text-[var(--color-on-surface)]">visi-react</strong> (lisensi
                  MIT).
                </p>
                <p>
                  • Tanda status agent di Ruang Wawancara memakai komponen{" "}
                  <strong className="text-[var(--color-on-surface)]">thinking-orbs</strong> (lisensi
                  MIT).
                </p>
                <p>
                  • Komponen antarmuka diadaptasi dari HeroUI v3, Cult UI, Spectrum UI, dan Iconoir
                  (lisensi MIT).
                </p>
                <p>
                  • Arahan nuansa visual terinspirasi dari template 8B.com (Pipit &amp; Saylo,
                  lisensi MIT) dengan implementasi dan konten orisinal InterviU.
                </p>
              </Accordion.Body>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </main>
    </div>
  );
}
