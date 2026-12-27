# InterviU

Web app latihan wawancara kerja berbahasa Inggris/Jerman/Jepang untuk siswa SMK dan
lulusan baru Indonesia — Web Design & Development Competition, IDN International
Festival 2026.

**Status build:** current production candidate, synchronized through commit
`7cac753` (27 December 2026). Landing motion, CV-processing feedback, and the
interview analysis layout are included in this snapshot.

Latihan berbasis suara: peserta menjawab 6 giliran, lalu membaca laporan berisi skor
isi, skor bahasa, koreksi terverifikasi kutipan, dan langkah perbaikan.

## Stack

| Lapis | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript strict |
| UI | Tailwind CSS 4, HeroUI 3, Recharts, `robot-heads` + `visi-react` (maskot) |
| Server state | TanStack Query 5 |
| API | Route Handlers di `app/api/**` (39 endpoint) |
| Database | PostgreSQL (Supabase) + Drizzle ORM, migrasi di `drizzle/` |
| Auth | Cookie sesi custom `interviu_session` (`lib/auth/session.ts`) |
| AI | Satu pintu LLM via `lib/providers/llm` — skor tetap dihitung di kode |
| Speech | Edge TTS (TTS) + Groq Whisper (STT) via `lib/providers/speech` |
| Deploy | Satu project Vercel (domain `*.vercel.app`) |

## Struktur

```text
app/
  (public)/          # landing, login, register, contoh, orbs, privacy
  (app)/             # home, setup, understand, briefing, room, report, career, history, settings
  api/               # 39 route BE (auth, doc, prof, job, plan, int, eval, rep, demo, speech, home, set, car)
components/          # komponen FE per modul + components/ui (primitive)
hooks/               # 16 hook TanStack Query
lib/                 # domain, scoring, verification, providers, db, auth, api-client
types/               # kontrak DTO - SATU sumber kebenaran FE & BE
drizzle/             # 4 migrasi
scripts/             # gate per batch, smoke LLM/voice, seed demo judge
tests/               # 35 berkas test (vitest)
docs/                # PRD, SRS FE/BE, run book, execution log
```

## Fitur yang sudah diperbarui

- Landing page native Next.js dengan motion untuk navbar, hero, collage, kartu,
  gambar, section, dan CTA. Scroll reveal memakai CSS dan `IntersectionObserver`,
  dengan konten visible sebagai fallback serta dukungan `prefers-reduced-motion`.
- Halaman Arah Karier menampilkan status proses CV yang eksplisit (spinner, progress
  bar, status aksesibel, dan state `thinking` pada Visi) saat profil sedang disusun.
- Fakta CV pada kartu saran tampil sebagai teks biasa, bukan pill background yang dapat
  membuat kalimat panjang terlihat seperti kartu tambahan.
- Ruang Wawancara memusatkan status analisis di kartu pertanyaan dengan spinner kecil;
  indikator duplikat di bawah maskot dihapus agar tidak overlap pada layar sempit.

## Validasi terakhir

```text
npm run typecheck  pass
npm run lint       pass
npm run test       35 test files / 291 tests pass
```

Export PDF server-side belum aktif pada build ini. Template rapor HTML tetap menjadi
referensi desain sampai renderer yang sesuai dipilih.

`types/` adalah kontrak bersama: FE dan BE membaca tipe yang sama, sehingga
mismatch DTO terdeteksi oleh `tsc`, bukan saat runtime.

## Menjalankan lokal

```bash
npm install
cp .env.example .env.local   # isi DATABASE_URL, AUTH_SECRET, LLM_API_KEY, ...
npm run dev -- --port 3100
```

Butuh PostgreSQL Supabase lewat pooler (mode transaction, port `6543`) dan
`prepare: false`. Lihat `docs/03_RUNBOOK.md` §1-§5 untuk detail gotcha.

## Quality gate

```bash
npm run typecheck    # tsc --noEmit
npm run lint        # eslint
npm test            # vitest run
npm run build       # next build

# Gate integrasi (butuh dev server di port 3100 + kuota AI)
GATE_BASE=http://localhost:3100 npm run gate:batch1
GATE_BASE=http://localhost:3100 npm run gate:batch2
GATE_BASE=http://localhost:3100 npm run gate:batch3
GATE_BASE=http://localhost:3100 npm run gate:batch4
```

## Environment variable

Semua hanya dibaca di server (tanpa prefix `NEXT_PUBLIC_`), kecuali
`NEXT_PUBLIC_USE_STUB_BE` yang dibaca browser. Daftar lengkap ada di
`.env.example` dan `docs/00_TECH_STACK.md`.

> `NEXT_PUBLIC_USE_STUB_BE` **default-nya mati** (backend sungguhan). Set ke
> `"true"` hanya untuk demo offline - mengaktifkannya di produksi membuat juri
> melihat data palsu.

## Dokumentasi

| Dokumen | Isi |
|---|---|
| `docs/01_PRD.md` | Fitur, user story, acceptance criteria |
| `docs/00_PROJECT_CONTEXT.md` | Latar belakang, domain, arsitektur, kuota |
| `docs/00_CODEBASE.md` | Standar kode, kontrak API, jebakan driver DB |
| `docs/00_SRS_INDEX.md` | Registri wiring 44 API ID + status |
| `docs/03_RUNBOOK.md` | Cara jalan, status batch, gotcha |
| `docs/EXECUTION_LOG.md` | Log sisi BE (`EXEC-001`...) - keputusan + bukti |
| `docs/EXECUTION_LOG_FE.md` | Log sisi FE (`FE-EXEC-...`) |

## Aturan yang tidak bisa ditawar

- Skor **tidak pernah** berasal dari LLM - dihitung di `lib/scoring/`.
- Koreksi **tidak pernah** dikirim tanpa verifikasi kutipan ke teks jawaban asli.
- Prompt evaluator **dilarang** menilai usia, gender, suku, aksen, atau sifat.
- Query wajib di-scope `user_id`; sumber daya user lain -> **404**, bukan 403.
- `ai_runs` menyimpan metadata saja. Tidak ada audio/berkas biner yang tersimpan.
- Tidak ada rahasia di sisi client.

## Lisensi

Hak cipta dilindungi. Dipakai untuk keperluan lomba.
