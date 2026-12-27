import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Microphone } from "iconoir-react";
import { Wordmark } from "@/components/layout/Wordmark";
import { LandingMotion } from "@/components/landing/LandingMotion";

const HELP_CARDS = [
  {
    title: "Tata bahasa",
    before: "I am work on web project",
    after: "I worked on a web project",
    copy: "Koreksi tata bahasa dengan kutipan dari jawabanmu sendiri, jadi kamu tahu persis bagian mana yang diperbaiki.",
    label: "Bahasa Inggris",
  },
  {
    title: "Pilihan kata",
    before: "I want money",
    after: "I want to grow my career",
    copy: "Kata yang terdengar wajar dan profesional untuk situasi wawancara, bukan sekadar benar secara tata bahasa.",
    label: "Bahasa Inggris",
    image: "/images/landing/01-help-pilihan-kata.jpg",
  },
  {
    title: "Etiket formal Jerman",
    before: "Ich will den Job",
    after: "Ich möchte die Stelle",
    copy: "Latihan bentuk sopan (Sie) dan pilihan kata yang tepat untuk wawancara berbahasa Jerman.",
    label: "Deutsch",
  },
  {
    title: "Bahasa sopan Jepang",
    before: "よろしくね",
    after: "よろしくお願いいたします",
    copy: "Latihan bahasa sopan dan salam wawancara yang pantas, dengan penjelasan dalam bahasa Indonesia.",
    label: "日本語",
  },
  {
    title: "Isi jawaban",
    before: "I'm good at teamwork.",
    after: "I led a team of four students.",
    copy: "Menilai apa yang kamu jawab: relevansinya dengan pertanyaan, kedalamannya, dan contoh nyata dari CV-mu.",
    label: "Semua bahasa",
    image: "/images/landing/02-help-isi-jawaban.jpg",
  },
];

const JOURNEY = [
  ["01", "Unggah CV dan lowongan", "Unggah CV atau tempel teksnya. Tambahkan lowongan yang kamu incar bila ada.", "/images/landing/03-visit-1-unggah.jpg"],
  ["02", "Agent memahami profilmu", "Agent membaca profil, mencocokkan lowongan, lalu menyusun rencana enam topik.", "/images/landing/04-visit-2-pahami.jpg"],
  ["03", "Wawancara enam pertanyaan", "Pilih bahasa dan mode. Jawab dengan teks atau suara; sesi tetap berjalan bila mikrofon bermasalah.", "/images/landing/05-visit-3-latih.jpg"],
  ["04", "Laporan yang bisa dipercaya", "Skor Isi dan Bahasa, koreksi dengan kutipan jawaban, serta kata yang perlu dilatih.", "/images/landing/06-visit-4-tinjau.jpg"],
] as const;

const AGENTS = [
  ["Perencana", "Membaca CV dan lowongan", "CV · Lowongan · Rencana", "Mencocokkan profilmu dengan lowongan, lalu menyusun enam topik wawancara.", "/images/landing/11-team-1-perencana.jpg"],
  ["Pewawancara", "Bertanya dan menggali", "Tanya · Gali · Suara", "Mengajukan pertanyaan satu per satu dan menggali lebih dalam bila perlu.", "/images/landing/12-team-2-pewawancara.jpg"],
  ["Penilai Isi", "Apa yang kamu jawab", "Isi · Saran · Skor", "Menilai relevansi dan kedalaman jawabanmu, lalu memberi saran yang bisa dicoba.", "/images/landing/13-team-3-penilai-isi.jpg"],
  ["Penilai Bahasa", "Bagaimana kamu menyampaikannya", "Tata bahasa · Kosakata · Etiket", "Mengoreksi dengan kutipan dari jawabanmu dan menjelaskannya dalam bahasa Indonesia.", "/images/landing/14-team-4-penilai-bahasa.jpg"],
] as const;

const LANGUAGES = [
  ["Inggris", "Pertanyaan umum wawancara kerja dan magang, dengan koreksi tata bahasa dan pilihan kata yang wajar.", "/images/landing/15-places-1-inggris.jpg"],
  ["Deutsch", "Latihan bentuk sopan (Sie) dan etiket wawancara untuk perusahaan Jerman.", "/images/landing/16-places-2-deutsch.jpg"],
  ["日本語", "Latihan bahasa sopan dan salam wawancara yang pantas dalam konteks kerja di Jepang.", "/images/landing/17-places-3-nihongo.jpg"],
] as const;

const QUESTIONS = [
  ["Tell me about yourself.", "Inggris", "Pertanyaan pembuka"],
  ["自己紹介をお願いします。", "日本語", "Pertanyaan pembuka"],
  ["Erzählen Sie mir etwas über sich.", "Deutsch", "Pertanyaan pembuka"],
  ["Why do you want to work here?", "Inggris", "Motivasi dan kecocokan"],
  ["当社を志望した理由を教えてください。", "日本語", "Motivasi dan kecocokan"],
  ["Warum möchten Sie bei uns arbeiten?", "Deutsch", "Motivasi dan kecocokan"],
] as const;

function LandingImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={1600}
      height={1067}
      className={className ?? "h-full w-full object-cover"}
      sizes="(max-width: 768px) 100vw, 50vw"
    />
  );
}

export default function LandingPage() {
  return (
    <div className="landing-page min-h-screen overflow-hidden bg-white text-[var(--color-on-surface)]">
      <LandingMotion />
      <header className="landing-nav fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-6" data-landing-motion="nav">
        <div className="mx-auto flex min-h-14 max-w-[1180px] items-center gap-4 rounded-full bg-white px-4 py-2 shadow-[0_14px_34px_-18px_rgba(38,34,94,.45)] sm:px-6">
          <Link href="#opening" aria-label="InterviU, kembali ke atas" className="inline-flex shrink-0 items-center">
            <Image
              src="/logo.png"
              alt="InterviU"
              width={120}
              height={48}
              className="h-9 w-auto object-contain"
              priority
            />
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Utama">
            <Link href="#help" className="landing-pill-link">Yang dilatih</Link>
            <Link href="#visit" className="landing-pill-link">Cara kerja</Link>
            <Link href="#team" className="landing-pill-link">Tim agent</Link>
            <Link href="#limits" className="landing-pill-link">Batas pemakaian</Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/login" className="hidden text-sm font-medium text-[var(--color-on-surface)] sm:inline-flex">Masuk</Link>
            <Link href="/register" className="landing-cta landing-cta-small">Mulai latihan <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </header>

      <main>
        <section id="opening" className="landing-hero scroll-mt-24 px-3 pt-3">
          <div className="landing-hero-sky mx-auto flex min-h-[min(800px,100svh)] max-w-[1400px] items-center rounded-[32px] px-5 pb-16 pt-32 sm:px-10 lg:px-16">
            <div className="mx-auto grid w-full max-w-[1180px] gap-10 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
              <div className="landing-reveal max-w-2xl" data-landing-motion="rise">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] shadow-sm">
                  <span className="size-2 rounded-full bg-[var(--color-primary)]" />
                  Lawan latihan yang sabar
                </div>
                <h1 className="font-serif-display max-w-[11em] text-4xl leading-[1.08] sm:text-6xl">
                  Takut salah bicara saat wawancara? Latih dulu di sini, dalam bahasa Inggris, Jerman, atau Jepang.
                </h1>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-[var(--color-secondary)] sm:text-lg">
                  InterviU adalah lawan latihan yang sabar. Unggah CV, jawab enam pertanyaan, lalu lihat dengan jelas bagian mana yang perlu diperbaiki, dalam bahasa Indonesia.
                </p>
                <Link href="/register" className="landing-cta mt-7">Mulai latihan <ArrowRight className="size-4" /></Link>
                <ul className="mt-10 grid gap-3 text-sm text-[var(--color-on-surface)] sm:grid-cols-2">
                  <li className="flex items-center gap-2"><Check className="size-4 text-[var(--color-primary)]" /> Teks atau suara</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[var(--color-primary)]" /> Umpan balik berbukti</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[var(--color-primary)]" /> Tiga bahasa target</li>
                  <li className="flex items-center gap-2"><Check className="size-4 text-[var(--color-primary)]" /> Data bisa dihapus</li>
                </ul>
              </div>
              <div className="landing-hero-collage grid grid-cols-2 gap-3 sm:gap-4">
                <div className="landing-collage-card landing-motion-float col-span-2 min-h-48 bg-white p-5 sm:min-h-56 sm:p-7" data-landing-motion="rise">
                  <p className="text-xs font-semibold text-[var(--color-primary)]">Agent InterviU</p>
                  <p className="mt-3 max-w-sm font-serif-display text-2xl sm:text-3xl">Koreksi yang menunjuk ke kalimatmu sendiri.</p>
                  <div className="mt-5 flex items-center gap-2 text-xs text-[var(--color-secondary)]"><span className="size-2 rounded-full bg-emerald-500" /> Siap membantu latihanmu</div>
                </div>
                <div className="landing-collage-image landing-motion-frame aspect-square overflow-hidden rounded-[24px] bg-[var(--color-surface-mist)]" data-landing-motion="frame"><LandingImage src="/images/landing/05-visit-3-latih.jpg" alt="Seseorang tersenyum saat panggilan video lewat laptop" /></div>
                <div className="landing-collage-card flex aspect-square flex-col justify-between bg-[var(--color-on-surface)] p-5 text-white sm:p-7" data-landing-motion="rise">
                  <Microphone className="size-6 text-[var(--color-tertiary)]" />
                  <p className="font-serif-display text-xl sm:text-2xl">Enam pertanyaan. Satu langkah lebih percaya diri.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="help" className="landing-section scroll-mt-24">
          <div className="landing-wrap">
            <div className="landing-heading max-w-2xl" data-landing-motion="rise">
              <p className="landing-kicker">Yang dilatih di InterviU</p>
              <h2 className="landing-title">Jawaban yang terdengar seperti dirimu, hanya lebih siap.</h2>
              <p className="landing-lead">Lima hal yang paling sering membuat jawaban wawancara terdengar kurang meyakinkan. Tiap kartu menunjukkan contoh sebelum dan sesudah.</p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {HELP_CARDS.map((card) => (
                <article key={card.title} className="landing-card flex min-h-72 flex-col justify-between p-6" data-landing-motion="scatter">
                  <div>
                    <h3 className="landing-card-title">{card.title}</h3>
                    <p className="mt-5 text-sm leading-relaxed"><span className="text-[var(--color-secondary)] line-through">{card.before}</span><span className="mx-2 text-[var(--color-secondary)]">→</span><strong>{card.after}</strong></p>
                    <p className="mt-5 text-sm leading-relaxed text-[var(--color-secondary)]">{card.copy}</p>
                  </div>
                  <div className="mt-6 flex items-end justify-between gap-4">
                    <span className="text-xs font-semibold text-[var(--color-primary)]">{card.label}</span>
                    {card.image && <div className="landing-motion-frame size-16 overflow-hidden rounded-2xl" data-landing-motion="frame"><LandingImage src={card.image} alt={card.title} /></div>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="visit" className="landing-section scroll-mt-24 bg-[var(--color-surface-mist)]">
          <div className="landing-wrap">
            <div className="grid gap-10 lg:grid-cols-[.75fr_1.25fr] lg:items-start">
              <div className="landing-heading lg:sticky lg:top-28" data-landing-motion="rise">
                <p className="landing-kicker">Cara kerja</p>
                <h2 className="landing-title">Kita unggah, pahami, latih dan tinjau.</h2>
                <p className="landing-lead">Dari CV sampai laporan, inilah yang terjadi di setiap langkah.</p>
              </div>
              <ol className="space-y-4">
                {JOURNEY.map(([number, title, body, image]) => (
                  <li key={number} className="landing-journey-card grid gap-5 p-5 sm:grid-cols-[180px_1fr] sm:p-6" data-landing-motion="rise">
                    <div className="landing-motion-frame aspect-[4/3] overflow-hidden rounded-2xl" data-landing-motion="frame"><LandingImage src={image} alt={title} /></div>
                    <div className="flex flex-col justify-center">
                      <p className="text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">Langkah {number}</p>
                      <h3 className="mt-2 landing-card-title">{title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary)]">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="proof" className="landing-section scroll-mt-24">
          <div className="landing-wrap">
            <div className="landing-heading max-w-2xl" data-landing-motion="rise"><p className="landing-kicker">Bukti di setiap koreksi</p><h2 className="landing-title">Koreksi yang ada buktinya.</h2><p className="landing-lead">Kamu berhak tahu mengapa jawabanmu dikoreksi. Koreksi tanpa bukti tidak ditampilkan.</p></div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Kutipan nyata", "Setiap koreksi menunjuk ke kalimat yang benar-benar kamu tulis atau ucapkan.", "/images/landing/07-play-1-kutipan-nyata.jpg"],
                ["Skor dari program", "AI menilai per aspek, tetapi penghitungan skor dilakukan oleh kode, bukan oleh AI.", "/images/landing/08-play-2-skor-program.jpg"],
                ["Penjelasan Indonesia", "Koreksi dalam bahasa target, penjelasannya dalam bahasamu.", "/images/landing/09-play-3-penjelasan-indonesia.jpg"],
                ["Pengucapan pendamping", "Kata yang perlu dilatih ditandai tanpa menghakimi dan tidak mengubah skor.", "/images/landing/10-play-4-pengucapan.jpg"],
              ].map(([title, body, image]) => (
                <article key={title} className="landing-proof-card overflow-hidden" data-landing-motion="rise">
                  <div className="landing-motion-frame aspect-[4/3] overflow-hidden" data-landing-motion="frame"><LandingImage src={image} alt={title} /></div>
                  <div className="p-5"><p className="text-sm leading-relaxed"><strong>{title}.</strong> {body}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="team" className="landing-section scroll-mt-24 bg-[var(--color-on-surface)] text-white">
          <div className="landing-wrap">
            <div className="landing-heading max-w-2xl" data-landing-motion="rise"><p className="landing-kicker text-[var(--color-tertiary)]">Siapa di balik sesimu</p><h2 className="landing-title text-white">Empat bagian agent, satu sesi yang terarah.</h2><p className="landing-lead text-white/70">Empat bagian agent bekerja bergantian untuk satu sesimu, dan setiap keputusan punya tujuan yang jelas.</p></div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {AGENTS.map(([title, role, tags, body, image]) => (
                <article key={title} className="landing-agent-card overflow-hidden border-white/15 bg-white/10" data-landing-motion="rise">
                  <div className="landing-motion-frame aspect-[4/5] overflow-hidden" data-landing-motion="frame"><LandingImage src={image} alt={title} /></div>
                  <div className="p-5"><h3 className="landing-card-title text-white">{title}</h3><p className="mt-1 text-xs text-[var(--color-tertiary)]">{role}</p><p className="mt-4 text-xs font-semibold text-white/70">{tags}</p><p className="mt-3 text-sm leading-relaxed text-white/70">{body}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="languages" className="landing-section scroll-mt-24">
          <div className="landing-wrap">
            <div className="landing-heading max-w-2xl" data-landing-motion="rise"><p className="landing-kicker">Ruang latihan</p><h2 className="landing-title">Pilih bahasa latihanmu.</h2><p className="landing-lead">Tiga bahasa, satu tempat untuk membangun kesiapan sebelum bertemu pewawancara sungguhan.</p></div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {LANGUAGES.map(([title, body, image]) => (<article key={title} className="landing-language-card overflow-hidden" data-landing-motion="rise"><div className="landing-motion-frame aspect-[16/10] overflow-hidden" data-landing-motion="frame"><LandingImage src={image} alt={title} /></div><div className="p-5"><h3 className="landing-card-title">{title}</h3><p className="mt-2 text-sm leading-relaxed text-[var(--color-secondary)]">{body}</p></div></article>))}
            </div>
          </div>
        </section>

         <section id="questions" className="landing-section scroll-mt-24 bg-[var(--color-surface-tint)]">
           <div className="landing-wrap"><div className="landing-heading max-w-2xl" data-landing-motion="rise"><p className="landing-kicker">Di dalam sesi</p><h2 className="landing-title">Pertanyaan yang akan kamu hadapi.</h2><p className="landing-lead">Pertanyaan pembuka dan motivasi dalam tiga bahasa, disusun dari konteks latihanmu.</p></div><div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{QUESTIONS.map(([question, language, type]) => (<blockquote key={question} className="landing-question-card" data-landing-motion="rise"><p className="font-serif-display text-xl">“{question}”</p><footer className="mt-6 flex items-center justify-between gap-3 text-xs text-[var(--color-secondary)]"><strong>{language}</strong><span>{type}</span></footer></blockquote>))}</div></div>
        </section>

        <section id="limits" className="landing-section scroll-mt-24">
          <div className="landing-wrap grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
             <div className="landing-heading" data-landing-motion="rise"><p className="landing-kicker">Batas pemakaian</p><h2 className="landing-title">Apa adanya, supaya tetap adil.</h2><p className="landing-lead">Batas harian ini menjaga layanan tetap berjalan dan bisa dipakai bersama.</p><div className="mt-7 space-y-3 text-sm text-[var(--color-secondary)]"><p><strong className="text-[var(--color-on-surface)]">Apakah skornya resmi?</strong> Tidak. Skor adalah estimasi untuk latihan.</p><p><strong className="text-[var(--color-on-surface)]">Mikrofon bermasalah?</strong> Kamu tetap bisa menjawab dengan mengetik.</p></div></div>
             <div className="landing-limit-panel" data-landing-motion="rise"><div className="grid gap-3 sm:grid-cols-2">{[["Sesi baru per hari", "3", "Enam pertanyaan per sesi"], ["Pemanggilan AI per hari", "40", "Dihitung per permintaan"], ["Panjang jawaban", "4.000", "Karakter maksimal"], ["Ukuran CV", "4 MB", "PDF, DOCX, atau tempel teks"]].map(([label, value, note]) => (<div key={label} className="border-b border-[var(--color-border-subtle)] pb-4"><p className="text-sm text-[var(--color-secondary)]">{label}</p><p className="mt-2 font-serif-display text-3xl text-[var(--color-primary)]">{value}</p><p className="mt-1 text-xs text-[var(--color-secondary)]">{note}</p></div>))}</div><p className="mt-6 text-xs text-[var(--color-secondary)]">Batas ini bisa berubah. Kuota dihitung per hari menurut waktu Indonesia bagian barat (WIB).</p></div>
          </div>
        </section>

        <section id="contact" className="landing-contact scroll-mt-24 px-3 pb-3">
           <div className="landing-motion-contact mx-auto grid max-w-[1400px] gap-8 rounded-[32px] bg-[var(--color-surface-tint)] px-5 py-14 sm:px-10 lg:grid-cols-2 lg:px-16 lg:py-20" data-landing-motion="contact"><div className="max-w-xl"><p className="landing-kicker">Mulai latihan</p><h2 className="landing-title">Siapkan satu sesi yang benar-benar milikmu.</h2><p className="landing-lead">Buat akun, unggah CV, dan pilih bahasa yang ingin kamu latih. Tidak perlu menyiapkan apa pun selain keberanian untuk mencoba.</p></div><div className="flex flex-col justify-center gap-3 sm:flex-row sm:items-center lg:justify-end"><Link href="/register" className="landing-cta">Buat akun gratis <ArrowRight className="size-4" /></Link><Link href="/login" className="landing-secondary-cta">Sudah punya akun? Masuk</Link></div></div>
        </section>
      </main>

      <footer className="bg-[var(--color-on-surface)] px-5 py-12 text-white sm:px-10 lg:px-16"><div className="mx-auto grid max-w-[1180px] gap-10 sm:grid-cols-3"><div><Wordmark href="#opening" tone="light" /><p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">Latihan wawancara kerja dalam bahasa Inggris, Jerman, dan Jepang dengan umpan balik berbahasa Indonesia.</p></div><div><p className="text-xs font-bold tracking-wider text-[var(--color-tertiary)] uppercase">Privasi</p><p className="mt-3 text-sm text-white/70">Hanya teks yang disimpan. File CV dan rekaman suara tidak disimpan. Data bisa dihapus kapan saja.</p></div><div><p className="text-xs font-bold tracking-wider text-[var(--color-tertiary)] uppercase">Navigasi</p><div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/70"><Link href="#help">Yang dilatih</Link><Link href="#visit">Cara kerja</Link><Link href="#limits">Batas pemakaian</Link><Link href="/privacy">Privasi</Link><Link href="/login">Masuk</Link></div></div></div></footer>
    </div>
  );
}
