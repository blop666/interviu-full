# InterviU — Tech Stack, Package Allowlist, dan Rencana TanStack Query

**Versi:** 1.0
**Tanggal:** 11 Desember 2026
**Status:** **USULAN.** Dirancang dari `01_PRD.md` dan mengikuti standar tim (stack Next.js yang sama dengan proyek sebelumnya). Belum ada source code InterviU yang diverifikasi.

> Tanda `[ISI]` berarti belum diputuskan. Versi tepat ditulis saat scaffolding (`[verifikasi saat npm install]`); jangan menebak nomor versi.

---

## 1. Keputusan yang Masih Terbuka

| ID | Keputusan | Opsi | Catatan |
|---|---|---|---|
| TS-01 | Konfirmasi stack Next.js | Ikuti standar tim vs lain | Maskot `robot-heads` mensyaratkan React ≥ 18 |
| TS-02 | Library autentikasi | Auth.js / Better Auth / Supabase Auth | Dokumen 01 menyebut Auth.js atau Better Auth (ADR) |
| TS-03 | Penyedia PostgreSQL | `[ISI]` | Perlu kuota gratis memadai untuk lomba |
| TS-04 | Penyedia dan model LLM | `[ISI]` | Endpoint xKiro belum terverifikasi (RK-01) |
| TS-05 | UI kit | `[ISI]` | Harus bisa dikustom ke token desain |
| TS-06 | Library ikon (satu saja) | `[ISI]`, mis. `iconoir-react` | Dilarang mencampur |
| TS-07 | Library validasi | Validator custom di `lib/domain` vs library skema | `[ISI]` |
| TS-08 | Ekstraksi PDF dan DOCX | `[ISI]` | Harus aman dan berjalan di runtime hosting |
| TS-09 | Pola akses Azure Speech | Audio lewat Route Handler vs token berumur pendek | Kunci permanen tidak boleh ke browser (BR-OPS-002) |
| TS-10 | Mekanisme tugas latar (abandon sesi) | Cron vs penandaan saat dibaca | `[ISI]` |

Setiap keputusan dicatat sebagai ADR dan dirujuk di EXECUTION_LOG.

---

## 2. Tech Stack (USULAN)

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
- UI kit: `[ISI]` (TS-05)
- Ikon: `[ISI]` (TS-06), satu library saja
- Font: heading serif dan body sans `[ISI — dari DESIGNER_GUIDE]`; huruf Jepang: Noto Sans JP / Noto Serif JP lewat `next/font`
- Responsif mobile-first: 360–414 px dan 1280 px

### Maskot
- Dua pustaka, satu kontrak state (`MascotAppState` di `hooks/use-mascot-state.ts`):
  - `robot-heads` (MIT; peer dependency React ≥ 18; canvas 2D; tanpa dependensi runtime) — dipakai **seluruh halaman kecuali Ruang Wawancara**, dibungkus di `components/mascot/Mascot.tsx`. Props pustaka yang relevan: `state`, `color`, `trimColor`, `screenColor`, `size`, `speed`, `paused`, `interactive`. Status pustaka: idle, thinking, listening, speaking, happy, error, sleeping (dan beberapa lain).
  - `visi-react` (MIT; peer dependency React 18/19; WebGL; tanpa dependensi runtime) — dipakai **hanya di Ruang Wawancara** (`/room/[sessionId]`), dibungkus di `components/mascot/VisiMascot.tsx`. API: `createVisi({ figure, restingMood, colours })`, method `idle/listen/think/speak/feel/voice`, komponen `<Visi>` (canvas, props `visi`, `framing`, `still`, `label`).
- Pemetaan internal ke `visi-react` (activity + feeling): `idle → idle/calm`, `listening → listening/curious`, `thinking → thinking/calm`, `speaking → speaking/warm`, `probing → thinking/curious`, `happy → idle/delighted`, `error → idle/startled`, `offline → idle/calm`. Tidak ada feeling negatif (`angry`, `deflated`, `disdainful`).
- Aturan isolasi: `robot-heads` hanya di-import di `components/mascot/Mascot.tsx`; `visi-react` hanya di-import di `components/mascot/VisiMascot.tsx`.
- Atribusi MIT wajib di README, halaman Privasi & Cara Kerja, dan proposal (kedua pustaka).

### Backend
- Route Handlers untuk modul AUTH, DOC, PROF, JOB, PLAN, INT, SPCH, EVAL, REP, HOME, CAR, SET, DEMO, OPS
- Logika murni di `lib/domain`, `lib/scoring`, `lib/verification` (dapat diuji tanpa jaringan)
- Helper HTTP: `lib/http.ts`; klien FE: `lib/api-client.ts`

### Authentication
- `[ISI]` (TS-02), sesi berbasis cookie httpOnly di server
- Email-password dan Google OAuth
- Authorization utama di Route Handler (scope `user_id`); RLS bila dipakai hanyalah lapisan tambahan

### Database
- PostgreSQL `[ISI — penyedia]`
- ORM: Drizzle ORM; migrasi: Drizzle Kit (`drizzle/*.sql`)
- Schema: `lib/db/schema.ts`
- Entitas konseptual (definisi final di SRS BE): `users`, `consents`, `documents` (teks saja), `profiles`, `job_postings`, `sessions`, `turns`, `answers`, `evaluations`, `corrections`, `pronunciation_results`, `language_notes`, `ai_runs`, `usage_counters`, `audit_events`

### AI dan Speech
- LLM: lewat `LLMProvider` di `lib/providers/llm`; penyedia dan model `[ISI]`; fallback model lewat environment
- STT dan Pronunciation Assessment: Azure AI Speech (en-US, de-DE, ja-JP)
- TTS: ElevenLabs
- Semua panggilan vendor hanya di `lib/providers/**`; UI dan domain tidak mengenal nama vendor

### Hosting
- Vercel `USULAN` (sesuai syarat web online dan gratis)
- Batas durasi fungsi serverless memengaruhi evaluasi (target p95 ≤ 15 detik) dan streaming audio; uji sejak awal

### Tooling
- ESLint 9 + `eslint-config-next`
- Test runner `[ISI]` (mis. Vitest) untuk logika skor dan verifikasi kutipan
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
| Library autentikasi | Auth | `[ISI]` TS-02 |
| `robot-heads` | Maskot | Diputuskan |
| `visi-react` | Maskot Ruang Wawancara (agent avatar WebGL) | Dipasang & dipakai sejak `EXEC-036` |
| UI kit | Komponen | `[ISI]` TS-05 |
| Library ikon (satu) | Ikon | `[ISI]` TS-06 |
| `iconoir-react` | Library ikon (satu) | Dipasang & dipakai (kunci di `DESIGN.md` §5) |
| `@heroui/react` | UI kit (primer) | Dipasang & dipakai |
| `recharts` | Chart SVG (line/area/composed) | Dipasang & dipakai sejak `EXEC-022`; belum dicatat di allowlist sebelumnya |
| Library validasi skema | Boundary validation | `[ISI]` TS-07 |
| Pustaka ekstraksi PDF dan DOCX | Baca dokumen | `[ISI]` TS-08 |
| `microsoft-cognitiveservices-speech-sdk` atau REST langsung | Azure Speech | `[ISI]` TS-09 |
| SDK ElevenLabs atau `fetch` langsung | TTS | `[ISI]`; `fetch` ke adapter lebih tipis |
| `eslint`, `eslint-config-next` | Lint | Diusulkan |
| Test runner | Test | `[ISI]` |
| `dotenv` | Env di skrip | Diusulkan |
| `clsx`, `tailwind-merge` | Utilitas kelas | Opsional |

### Aturan
- Satu library ikon; satu library server state; **tidak ada state manager global lain** untuk server state.
- Jangan menambah package yang fungsinya sudah dicakup package di atas.
- Jangan memakai library pihak ketiga yang menyalin asset atau markup template referensi desain.
- Setiap package baru: catat nama, versi, fungsi, lisensi, dan alasan.
- Cek lisensi sebelum memasukkan kode ke repo publik. Komponen komunitas dengan lisensi tidak jelas tidak boleh dipakai.

---

## 4. Environment Variable (nama USULAN)

Hanya di server; `.env.example` berisi nama tanpa nilai.

| Variabel | Fungsi |
|---|---|
| `DATABASE_URL` | Koneksi PostgreSQL |
| `AUTH_SECRET` (nama tergantung library) | Penandatanganan sesi |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | OAuth Google |
| `LLM_BASE_URL`, `LLM_API_KEY` | Gateway LLM |
| `LLM_MODEL_PRIMARY`, `LLM_MODEL_FALLBACK` | Model utama dan cadangan |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | Azure Speech |
| `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID_EN`, `_DE`, `_JA` | TTS dan voice per bahasa |
| `QUOTA_SESSIONS_PER_DAY`, `QUOTA_AI_CALLS_PER_DAY` | Kuota (default 3 dan 40) |
| `QUOTA_GLOBAL_TOKENS_PER_DAY` | `[ISI]` |
| `DEMO_ONLY` | Tombol darurat mode demo |

Variabel divalidasi saat startup di `lib/env.ts`; aplikasi gagal cepat bila ada yang hilang. Tidak ada variabel rahasia yang diawali `NEXT_PUBLIC_`.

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
- Tidak ada import `robot-heads` di luar `components/mascot/Mascot.tsx` dan tidak ada import `visi-react` di luar `components/mascot/VisiMascot.tsx`.
- Tidak ada nama vendor di komponen UI dan domain.
- Kredensial tidak muncul di client bundle.
- Audio tidak tersimpan di database maupun storage.
- Query penting memiliki index; daftar besar memakai pagination.
- `npm run lint` dan `npm run build` lulus.
