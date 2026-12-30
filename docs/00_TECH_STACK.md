# InterviU — Tech Stack, Package Allowlist, dan Rencana TanStack Query

**Versi:** 1.2 (15 Des 2026 — §3 & §4 disinkronkan dengan Batch 3 / `lib/env.ts`)
**Tanggal:** 11 Desember 2026
**Status:** **Keputusan tech stack sudah final** (14 Des 2026) dan dicatat sebagai ADR di `docs/EXECUTION_LOG.md` entri `EXEC-004`. Source code Batch 1–3 sudah terimplementasi dan gate-nya hijau (`EXEC-007` 26/26, `EXEC-008` 28/28, `EXEC-010` 23/23). Tabel environment variable §4 kini **sinkron dengan `lib/env.ts`** (27 variabel).

> Tanda `[ISI]` berarti belum diputuskan. Versi tepat ditulis saat scaffolding (`[verifikasi saat npm install]`); jangan menebak nomor versi.

---

## 1. Keputusan yang Sudah Final

> Seluruh keputusan di bawah sudah dikonfirmasi user pada 14 Des 2026 dan dicatat sebagai ADR di `docs/EXECUTION_LOG.md` entri `EXEC-004`. Tidak ada keputusan `[ISI]` yang tersisa di tabel ini.

| ID | Keputusan | Nilai final | Alasan & Catatan |
|---|---|---|---|
| TS-01 | Konfirmasi stack Next.js | Next.js 16 App Router + React 19 + TypeScript strict | Maskot `robot-heads` mensyaratkan React ≥ 18 ✓ |
| TS-02 | Library autentikasi | **Session cookie custom** di `lib/auth/session.ts` — **tanpa library pihak ketiga** | Skema DB sudah punya tabel `auth_sessions`; kontrak `/api/auth/*` sudah bespoke; hash password pakai `crypto.scrypt` bawaan Node (nol package baru) |
| TS-03 | Penyedia PostgreSQL | **Supabase** (free tier) | Dipilih 15 Des 2026 (lihat `EXEC-006`). Free tier: 500 MB DB, 1 GB file storage, 5 GB egress, 2 project aktif. Supavisor pooler dipakai untuk koneksi serverless dengan `prepare: false` (mode transaction). Alternatif yang dipertimbangkan: Neon (free tier), Railway |
| TS-04 | Penyedia dan model LLM | **aerolink** `https://cgapi.aerolink.lat/v1` (OpenAI-compatible) · primary **`gpt-6-luna`** · fallback **`gpt-6.1-terra`** | Katalog model diverifikasi live 14 Des 2026 (`GET /v1/models` → 9 model, endpoint `openai-chat` + `openai-responses`). Fallback sengaja **lebih besar**, bukan lebih murah: dipakai saat JSON keluaran tidak valid |
| TS-05 | UI kit | **HeroUI v3** | Seluruh 15 SRS FE sudah merujuk HeroUI v3; milik tim FE |
| TS-06 | Library ikon (satu saja) | **`iconoir-react`** | Icon Family Lock — dilarang mencampur (PLAYBOOK §2.4) |
| TS-07 | Library validasi | **Zod** | `fieldErrors` diambil langsung dari `ZodError.flatten()`; cocok dengan bentuk `ApiError` di `00_CODEBASE.md` §4 |
| TS-08 | Ekstraksi PDF dan DOCX | **`unpdf`** (PDF) + **`mammoth`** (DOCX) | Pure JS tanpa native binding → aman di runtime Vercel serverless |
| TS-09 | Pola akses Azure Speech | **Route Handler** (`API-SPCH-001`, `API-SPCH-002`) | Kunci permanen tidak pernah masuk browser (BR-OPS-002) |
| TS-10 | Mekanisme tugas latar (abandon sesi) | **Lazy check** saat `GET /api/sessions` + **reaper** untuk status `evaluating` | Vercel Cron Hobby hanya 2×/hari — terlalu kasar untuk ambang "sesi ditinggal 2 jam" |
| TS-11 | Test runner *(tambahan)* | **Vitest** | Wajib untuk `lib/scoring` dan `lib/verification` (CP-02, BR-EVAL-002, BR-EVAL-004) |
| TS-12 | Model LLM *(tambahan)* | `gpt-6-luna` = $0.10/M token in, $0.50/M token out | ≈ **$0.0084 per sesi** → 300 sesi ≈ **$2.51**. LLM adalah komponen **paling murah**, bukan termahal |
| TS-13 | Stack suara *(tambahan)* | STT primer **Groq Whisper** (`whisper-large-v3-turbo`, free tier 8 jam/hari) · TTS primer **Azure Neural** (free tier 500.000 char/bulan) · TTS fallback **Edge TTS** · Pronunciation **Azure**, `en-US` saja | Target biaya suara **$0–2/bulan**. Detail di `docs/srs/be/SRS_SPCH_BE.md` |

Setiap keputusan dicatat sebagai ADR dan dirujuk di EXECUTION_LOG.

---

## 2. Tech Stack (FINAL — sudah dipakai Batch 1–2)

### Core
- Language: TypeScript (strict)
- Runtime: Node.js
- Package manager: npm
- Framework: Next.js 16.x, App Router
- UI library: React 19.x
- API: Next.js Route Handlers (`app/api/**/route.ts`)
- Module alias: `@/*`

### Frontend
- Tailwind CSS 4, `app/globals.css` berbasis token CSS
- UI kit: **HeroUI v3** (TS-05)
- Ikon: **`iconoir-react`** (TS-06), satu library saja
- Font: heading serif dan body sans `[ISI — dari DESIGNER_GUIDE]`; huruf Jepang: Noto Sans JP / Noto Serif JP lewat `next/font`
- Responsif mobile-first: 360–414 px dan 1280 px

### Maskot
- `robot-heads` (MIT; peer dependency React ≥ 18; canvas 2D; tanpa dependensi runtime)
- Dibungkus di `components/mascot/Mascot.tsx`; halaman tidak mengimpor `robot-heads` langsung
- Props pustaka yang relevan: `state`, `color`, `trimColor`, `screenColor`, `size`, `speed`, `paused`, `interactive`
- Status pustaka: idle, thinking, listening, speaking, happy, error, sleeping (dan beberapa lain)
- Pemetaan internal: `probing → thinking`, `offline → sleeping` (verifikasi tampilan di playground)
- Atribusi MIT wajib di README, halaman Privasi & Cara Kerja, dan proposal

### Backend
- Route Handlers untuk modul AUTH, DOC, PROF, JOB, PLAN, INT, SPCH, EVAL, REP, HOME, CAR, SET, DEMO, OPS
- Logika murni di `lib/domain`, `lib/scoring`, `lib/verification` (dapat diuji tanpa jaringan)
- Helper HTTP: `lib/http.ts`; klien FE: `lib/api-client.ts`

### Authentication
- **Session cookie custom** di `lib/auth/session.ts` (TS-02); **tanpa library autentikasi pihak ketiga**
- Token sesi acak disimpan sebagai **hash** di tabel `auth_sessions`; cookie `httpOnly` + `SameSite=Lax` + `Secure` (produksi)
- Password di-hash dengan `crypto.scrypt` bawaan Node (salt per-user); perbandingan **timing-safe**
- Email-password dan Google OAuth
- Authorization utama di Route Handler (scope `user_id`); RLS bila dipakai hanyalah lapisan tambahan

### Database
- PostgreSQL **Supabase** (free tier) - TS-03 sudah final
- ORM: Drizzle ORM; migrasi: Drizzle Kit (`drizzle/*.sql`)
- Driver: `postgres` (postgres.js) + Drizzle ORM. **Bukan** `@supabase/supabase-js`: Supabase Auth tidak dipakai (session cookie custom, TS-02), sehingga cukup PostgreSQL murni
- Koneksi: **Supavisor pooler** (`aws-0-<REGION>.pooler.supabase.com`) dengan `prepare: false` (mode transaction). Region proyek: **`ap-southeast-2`** (host direct `db.<REF>.supabase.co` **tidak resolve** di DNS pada proyek ini - hanya pooler yang bisa dipakai)
- Batas free tier yang perlu dijaga: 500 MB database, 1 GB file storage, 5 GB egress/bulan, project di-pause otomatis setelah ~7 hari tanpa aktivitas (bangunkan kembali dari Dashboard)
- Schema: `lib/db/schema.ts`
- Entitas konseptual (definisi final di SRS BE): `users`, `consents`, `documents` (teks saja), `profiles`, `job_postings`, `sessions`, `turns`, `answers`, `evaluations`, `corrections`, `pronunciation_results`, `language_notes`, `ai_runs`, `usage_counters`, `audit_events`

### AI dan Speech
- LLM: lewat `LLMProvider` di `lib/providers/llm`; **aerolink** `https://cgapi.aerolink.lat/v1` (OpenAI-compatible); primary `gpt-6-luna`, fallback `gpt-6.1-terra`; fallback model lewat environment
- **STT:** primer **Groq Whisper** `whisper-large-v3-turbo` (free tier 8 jam audio/hari, multi-bahasa); fallback **Azure AI Speech** (free tier 5 jam/bulan)
- **Pronunciation Assessment:** **Azure AI Speech**, hanya `en-US`; `de-DE` dan `ja-JP` mengembalikan `not_available`
- **TTS:** primer **Azure AI Speech Neural** (free tier 500.000 karakter/bulan); fallback **Edge TTS** (neural voice gratis tanpa kuota); ElevenLabs hanya opsional premium (tidak dipakai di MVP)
- Semua panggilan vendor hanya di `lib/providers/**`; UI dan domain tidak mengenal nama vendor

### Hosting
- Vercel Hobby (sesuai syarat web online dan gratis)
- Batas durasi fungsi serverless memengaruhi evaluasi (target p95 ≤ 15 detik) dan streaming audio; uji sejak awal
- **Batas body request Vercel = 4.5 MB** → rekaman audio wajib dikompresi di client dan dibatasi **4 MB** (`SRS_SPCH_BE.md` VR-SPCH-001)
- Evaluasi asinkron dijalankan lewat **`after()` Next.js + reaper**, bukan cron (lihat TS-10)

### Tooling
- ESLint 9 + `eslint-config-next`
- Test runner **Vitest** (TS-11) untuk logika skor dan verifikasi kutipan
- `dotenv`
- Skrip `llm:smoke` untuk verifikasi provider
- Skrip Drizzle untuk migrasi

---

## 3. Package Allowlist

Hanya package berikut yang boleh dipakai. Package di luar daftar harus dicatat di EXECUTION_LOG beserta alasannya sebelum ditambahkan. Status `[ISI]` berarti belum diputuskan.

| Package | Fungsi | Status |
|---|---|---|
| `next`, `react`, `react-dom` | Framework | Diusulkan |
| `typescript`, `@types/*` | Tipe | Diusulkan |
| `tailwindcss` dan plugin PostCSS/Turbopack sesuai versi | Styling | Diusulkan |
| `@tanstack/react-query` | Server state | Diusulkan |
| `@tanstack/react-query-devtools` (dev) | Debug cache | Opsional |
| `drizzle-orm`, `drizzle-kit`, `postgres` | Database | Diusulkan |
| ~~Library autentikasi~~ | Auth | **Tidak ada library** — session cookie custom (`lib/auth/session.ts`) + `crypto.scrypt` bawaan Node (TS-02) |
| `robot-heads` | Maskot | Diputuskan |
| UI kit | Komponen | **HeroUI v3** (TS-05) |
| Library ikon (satu) | Ikon | **`iconoir-react`** (TS-06) |
| Library validasi skema | Boundary validation | **Zod** (TS-07) |
| `unpdf` | Baca PDF | **Diputuskan** (TS-08) |
| `mammoth` | Baca DOCX | **Diputuskan** (TS-08) |
| REST langsung (`fetch`) ke Azure Speech | TTS + Pronunciation + STT fallback | **Diputuskan** (TS-09) |
| REST langsung (`fetch`) ke Groq Whisper | STT primer | **Diputuskan** (TS-13) |
| Edge TTS (protokol unofficial) | TTS fallback | **Diputuskan (Batch 3)** — dipakai sebagai fallback tanpa kunci API. Dicatat di `docs/EXECUTION_LOG.md` entri `EXEC-010`; **tanpa package npm baru** (WebSocket bawaan Node) |
| REST langsung (`fetch`) ke ElevenLabs | TTS premium opsional | Tidak dipakai di MVP |
| `eslint`, `eslint-config-next` | Lint | Diusulkan |
| `vitest` | Test | **Diputuskan** (TS-11) |
| `dotenv` | Env di skrip | Diusulkan |
| `clsx`, `tailwind-merge` | Utilitas kelas | Opsional |

### Aturan
- Satu library ikon; satu library server state; **tidak ada state manager global lain** untuk server state.
- Jangan menambah package yang fungsinya sudah dicakup package di atas.
- Jangan memakai library pihak ketiga yang menyalin asset atau markup template referensi desain.
- Setiap package baru: catat nama, versi, fungsi, lisensi, dan alasan.
- Cek lisensi sebelum memasukkan kode ke repo publik. Komponen komunitas dengan lisensi tidak jelas tidak boleh dipakai.

---

## 4. Environment Variable (nama FINAL — tidak diubah)

Hanya di server; `.env.example` berisi nama tanpa nilai.

> Status tabel ini: **sinkron dengan `lib/env.ts`** (27 variabel terbaca di
> `EXEC-010`, 15 Des 2026). Sumber kebenaran untuk nilai default tetap
> `lib/env.ts`; tabel ini dokumentasi. **Nama variabel tidak boleh diganti**
> tanpa update dokumen ini + entri `EXECUTION_LOG`.

### 4.1 Inti (wajib)

| Variabel | Default | Fungsi |
|---|---|---|
| `NODE_ENV` | `development` | Mode runtime Next.js (`development` / `test` / `production`) |
| `DATABASE_URL` | — (wajib) | Koneksi PostgreSQL Supabase **lewat pooler** (`postgresql://postgres.<REF>:<pw>@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres`) |
| `AUTH_SECRET` | — (wajib, ≥ 32 char) | Penandatanganan token sesi (`openssl rand -base64 48`) |
| `AUTH_SESSION_TTL_DAYS` | `30` | Masa berlaku cookie sesi (1–365 hari) |

### 4.2 LLM

| Variabel | Default | Fungsi |
|---|---|---|
| `LLM_BASE_URL` | `https://cgapi.aerolink.lat/v1` | Base URL penyedia OpenAI-compatible (aerolink) |
| `LLM_API_KEY` | — (wajib) | API key aerolink |
| `LLM_MODEL_PRIMARY` | `gpt-6.1-terra` | Model utama. **EXEC-018** — ditukar dengan `gpt-6-luna`: pada data `ai_runs` 14 hari, `gpt-6.1-terra` ~2x lebih cepat untuk beban yang sama (rencana 13,4 s vs 30,5 s rata-rata; ekstraksi profil 3,5 s vs 6,6 s). **EXEC-019** — urutannya dikuatkan lewat benchmark langsung ke penyedia: 14 ronde dengan prompt aplikasi asli -> **14/14 keluaran valid, rata-rata 8,7 detik** |
| `LLM_MODEL_FALLBACK` | `gpt-5.6-luna` | Model cadangan bila model utama gagal. **EXEC-019** — **`gpt-6-luna` dibuang**: data `ai_runs` produksi menunjukkan hanya **3 dari 20** permintaan `generate-plan` berhasil (14 `PROVIDER_ERROR`), dan yang berhasil butuh 27-44 detik - melebihi budget percobaan kedua. `gpt-5.6-luna` (keluarga 5.6): token keluar 770-829, rata-rata 10,6 detik - muat di budget 30 detik |
| `LLM_PROVIDER_MODE` | `live` | `live` = memanggil penyedia; `stub` =answered deterministik untuk test (**tidak** menulis ke `ai_runs`) |
| `LLM_TIMEOUT_MS` | `45000` | Batas waktu satu panggilan LLM (1.000–300.000). **Tambahan Batch 2** — dinaikkan dari 20.000 karena model penalaran butuh lebih lama |
| `LLM_TOTAL_TIMEOUT_MS` | `55000` | Batas total waktu lintas seluruh percobaan LLM (3.000–300.000) agar aman di bawah `maxDuration = 120` pada route Next.js serverless. **EXEC-018** — dibagi rata ke 2 percobaan (primary 25 s + fallback 30 s), bukan 45 s + 5 s. **EXEC-019** — dinaikkan dari 50.000 ke 55.000; nilai 55.000 sudah dipakai kode sejak `EXEC-018`, tabel sebelumnya belum sinkron |
| `LLM_REASONING_EFFORT` | `low` | Tingkat penalaran (`minimal` / `low` / `medium` / `high`). **Tambahan Batch 2** — `low` memangkas latensi 57 s -> 10–16 s |
| `LLM_MAX_OUTPUT_TOKENS` | *(kosong)* | Batas token keluaran; **hanya dikirim** bila diisi (beberapa model menolak parameter ini). **EXEC-018** — WAJIB tetap kosong: diuji `2000` -> JSON terpotong (`Unterminated string`), `1200` -> JSON habis di dalam blok ``. Token penalaran ikut dihitung |

### 4.3 Suara (dipakai Batch 3)

| Variabel | Default | Fungsi |
|---|---|---|
| `GROQ_API_KEY` | *(kosong)* | STT primer (Whisper, gratis) |
| `AZURE_SPEECH_KEY` | *(kosong)* | Azure Speech — TTS + Pronunciation + STT fallback |
| `AZURE_SPEECH_REGION` | *(kosong)* | Region Azure Speech (wajib bila `AZURE_SPEECH_KEY` diisi) |
| `SPEECH_ENABLED` | `false` | Toggle seluruh layanan suara. **Batch 3 mengisi `true`** |
| `PRONUNCIATION_ENABLED` | `false` | Toggle Pronunciation Assessment (hanya `en-US`) |

### 4.4 Kuota & rate limit

| Variabel | Default | Fungsi |
|---|---|---|
| `QUOTA_SESSIONS_PER_DAY` | `3` | Sesi interview per user per hari |
| `QUOTA_AI_CALLS_PER_DAY` | `40` | Panggilan LLM per user per hari |
| `QUOTA_GLOBAL_TOKENS_PER_DAY` | `10000000` | ≈ 240 sesi/hari global (TS-12) |
| `QUOTA_GLOBAL_SPEECH_SECONDS_PER_DAY` | `28800` | 8 jam — selaras free tier Groq |
| `QUOTA_SPEECH_SECONDS_PER_MONTH` | `18000` | 5 jam — selaras free tier Azure F0 |
| `QUOTA_USER_SPEECH_SECONDS_PER_DAY` | `900` | 15 menit audio suara per user per hari. **Tambahan Batch 3** — tanpa batas per user, satu akun bisa menghabiskan kuota global harian Groq |
| `RATE_LIMIT_ENABLED` | `true` | Toggle rate limit per IP/rute. **Tambahan Batch 2** |

### 4.5 Mode demo

| Variabel | Default | Fungsi |
|---|---|---|
| `DEMO_ONLY` | `false` | Tombol darurat mode demo (semua endpoint AI menyalin jawaban statis) |
| `DEMO_JUDGE_ENABLED` | `false` | Mengaktifkan `POST /api/auth/demo` (akun juri). **Tambahan Batch 2** |
| `DEMO_JUDGE_EMAIL` | `demo@interviu.local` | Email akun juri demo. **Tambahan Batch 2** |

### 4.6 Terencana (belum ada di `lib/env.ts`)

| Variabel | Rencana | Catatan |
|---|---|---|
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Batch 5 | OAuth Google — belum ada di kode; jangan diisi dulu |
| `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID_EN` / `_DE` / `_JA` | MVP+ | TTS premium opsional — tidak dipakai MVP |
| `DEMO_JUDGE_PASSWORD` | skrip seed/gate | Dipakai `scripts/seed-demo-judge.ts` dan `scripts/gate-demo-judge.ts`; API memverifikasi payload terhadap hash DB dan tidak membaca password plaintext dari env |

Variabel divalidasi saat startup di `lib/env.ts` (**fail-fast** saat module
load); aplikasi gagal cepat bila ada yang hilang, dan pesan error hanya
menyebut **nama** variabel — nilainya tidak pernah dicetak. Tidak ada variabel
rahasia yang diawali `NEXT_PUBLIC_`.

---

## 5. TanStack Query

### Tujuan
Mengelola **server state** di browser: cache, deduplikasi request, refetch terkontrol, invalidation setelah mutation, dan status loading/error yang konsisten. TanStack Query tidak mempercepat query PostgreSQL; ia mengurangi request HTTP berulang. Optimasi database tetap lewat index, pagination, dan payload kecil.

### QueryClient

```ts
import { QueryClient } from "@tanstack/react-query";

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30_000, gcTime: 5 * 60_000, retry: 1, refetchOnWindowFocus: false },
      mutations: { retry: 0 },
    },
  });
}
```

Satu `QueryClient` per sesi browser, dibuat lewat `useState(makeQueryClient)` di `app/providers.tsx`. Mutation tidak di-retry otomatis agar pengiriman jawaban dan pembuatan sesi tidak terduplikasi.

### Query Key

```ts
export const queryKeys = {
  me: ["me"] as const,
  profile: (userId: string) => ["profile", userId] as const,
  documents: (userId: string) => ["documents", userId] as const,
  sessions: (userId: string) => ["sessions", userId] as const,
  session: (sessionId: string) => ["session", sessionId] as const,
  turns: (sessionId: string) => ["turns", sessionId] as const,
  evaluation: (answerId: string) => ["evaluation", answerId] as const,
  report: (sessionId: string) => ["report", sessionId] as const,
  languageNotes: (userId: string) => ["language-notes", userId] as const,
  quota: (userId: string) => ["quota", userId] as const,
};
```

- Key memuat ID resource; tidak boleh memuat token, secret, atau isi CV/jawaban.
- Tidak memakai key string acak.

### Stale Time dan Invalidation

| Data | `staleTime` awal | Invalidation |
|---|---:|---|
| Profil | 5 menit | Setelah edit atau konfirmasi profil |
| Dokumen | 60 detik | Setelah unggah atau hapus |
| Daftar sesi | 60 detik | Setelah sesi dibuat, selesai, atau dihapus |
| Detail sesi | 10–30 detik | Setelah perubahan status sesi |
| Turns | 0–10 detik | Setelah jawaban dikirim |
| Evaluasi | 0 detik saat diproses | Polling sampai terminal |
| Laporan | 60 detik | Tidak berubah setelah `ready`; invalidate saat dihapus |
| Catatan Bahasa | 60 detik | Setelah sesi selesai atau catatan diubah |
| Kuota | 30 detik | Setelah sesi dibuat atau panggilan AI |

### Aturan
- Invalidate key paling sempit setelah mutation sukses; jangan invalidate seluruh cache.
- **Jangan optimistic-update** pengiriman jawaban, evaluasi, hapus data, atau pembuatan sesi tanpa rollback.
- `setQueryData` hanya bila bentuk response mutation sama dengan bentuk cache.
- Query yang bergantung pada ID memakai `enabled`.

### Polling Evaluasi

```ts
refetchInterval: (query) => {
  const status = query.state.data?.status;
  return status === "pending" || status === "evaluating" ? 3_000 : false;
}
```

Hentikan polling saat `ready` atau `failed`. Evaluasi p95 ≤ 15 detik, jadi tampilkan status yang jujur dan opsi coba lagi bila `failed`.

### State yang BUKAN Server State
- Status pemutaran audio, level suara, dan status maskot adalah **state lokal UI** (hook dan reducer), bukan React Query.
- Isi draf jawaban disimpan lokal agar tidak hilang saat modal login kedaluwarsa muncul; tidak disimpan di query cache.

### Server Component vs Client Component
Server Component untuk landing statis, metadata, dan halaman Sesi Contoh. TanStack Query dipakai di Client Component yang membutuhkan interaksi (Ruang Wawancara, form setup, laporan interaktif). Jangan memindahkan semua fetch tanpa kebutuhan.

---

## 6. Audio, Speech, dan Maskot di Frontend

- **Level suara:** audio yang diputar dihubungkan ke `AudioContext` → `AnalyserNode`; hitung RMS tiap frame, haluskan (naik cepat, turun lambat), beri ambang, lalu kirim sebagai `level` 0–1 ke Maskot. Karena dibaca dari audio yang benar-benar diputar, sinkron secara alami dan tidak memerlukan data fonem.
- **Sumber audio:** dari endpoint server sendiri atau blob URL, supaya tidak terblokir CORS dan kunci API tetap di server.
- **Autoplay policy:** `AudioContext` dimulai dari ketukan pengguna (tombol "Mulai wawancara").
- **Timestamp ElevenLabs** (`with-timestamps` / `stream-with-timestamps`): waktu per karakter. Dipakai nanti untuk caption sinkron dan jeda (F-SPCH-08, Low); bukan untuk bentuk mulut. Untuk bahasa Jepang, timing per karakter tidak mewakili suku kata.
- **Mikrofon:** minta izin hanya saat dibutuhkan; bila ditolak atau tidak tersedia, turun ke mode teks tanpa menggagalkan sesi.
- Hook yang disarankan: `use-audio-level.ts`, `use-mascot-state.ts`, `use-microphone.ts`. Hook tidak menyebut nama vendor.

---

## 7. Database dan Performa

- Foreign key wajib; UUID primary key; `created_at`, `updated_at` UTC.
- Index pada seluruh FK dan pola `(user_id, created_at)`.
- Cursor pagination untuk riwayat sesi dan turns: `{ items, nextCursor }`.
- Hindari `select *` untuk daftar besar; batasi ukuran kolom JSONB.
- Hanya teks yang disimpan; **tidak ada** tabel atau kolom untuk audio atau file.
- Ukur query lambat dengan `EXPLAIN ANALYZE` sebelum mengubah cache secara agresif.
- Semua query memiliki scope `user_id` sebelum membaca data.

---

## 8. Keamanan

- Secret hanya di environment variable; tidak ada di client bundle, log, atau query cache.
- Token OAuth dan kunci provider tidak pernah dikirim ke browser.
- Validasi MIME, ekstensi, dan ukuran berkas; batas teks sesuai BR-14.
- Pengambilan lowongan dari link: lindungi SSRF (blokir alamat privat/loopback, batasi redirect, timeout, ukuran), hormati robots.
- Teks CV dan lowongan diperlakukan sebagai data; tidak masuk sebagai instruksi sistem.
- Rate limit pada auth, unggah, chat/jawaban, evaluasi, dan Dengar contoh.
- Idempotency pada pengiriman jawaban dan retry job.
- Log AI (`ai_runs`) tanpa isi percakapan, CV, atau jawaban.
- Error response ke client tidak memuat SQL, token, atau stack trace.
- Persetujuan privasi dicatat dengan aktor, waktu, dan versi teks.
- Hard delete benar-benar menghapus data pengguna sesuai kebijakan.

---

## 9. Urutan Implementasi yang Disarankan

1. Scaffolding repo, lint, build, deploy awal ke hosting, `lib/env.ts`.
2. Klien LLM dan `llm:smoke`; health check.
3. Provider adapter kosong (kontrak dan stub) untuk LLM, STT, Pronunciation, TTS.
4. QueryClient, provider, `api-client`, query keys.
5. Auth dan persetujuan privasi.
6. Unggah CV, ekstraksi, profil.
7. Lowongan, rencana, kecocokan.
8. Ruang Wawancara versi teks, evaluasi dua jalur, verifikasi kutipan, skor.
9. Laporan dan review.
10. Sesi Contoh dan akun demo (lebih awal bila memungkinkan, sebagai pengaman).
11. STT, TTS, Pronunciation Assessment.
12. Maskot dan sinkron audio.
13. Beranda, riwayat, privasi, pengaturan, halaman sistem.
14. Index database, pagination, `EXPLAIN ANALYZE`.
15. Jalankan `npm run lint` dan `npm run build` pada setiap tahap.

---

## 10. Acceptance Checklist Stack

- Tidak ada request duplikat untuk query key yang sama saat komponen mount bersamaan.
- Daftar sesi konsisten setelah membuat, menyelesaikan, atau menghapus sesi.
- Evaluasi berhenti polling saat terminal; status gagal tampil jujur dengan opsi coba lagi.
- Cache tidak menyimpan token atau isi sensitif.
- Tidak ada import `robot-heads` di luar `components/mascot/`.
- Tidak ada nama vendor di komponen UI dan domain.
- Kredensial tidak muncul di client bundle.
- Audio tidak tersimpan di database maupun storage.
- Query penting memiliki index; daftar besar memakai pagination.
- `npm run lint` dan `npm run build` lulus.
