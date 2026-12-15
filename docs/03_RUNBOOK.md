# InterviU — Run Book BE

**Status:** Aktif — dipakai sebagai titik masuk utama sesi baru.
**Tanggal:** 15 Desember 2026
**Pemakai:** BE Agent · FE Agent

> Dokumen ini menjawab satu pertanyaan: *"aku mau lanjut dari mana, dan
> bagaimana cara menjalankan/mengeceknya?"* Untuk **apa** dan **mengapa** setiap
> keputusan diambil, baca `docs/EXECUTION_LOG.md`.

---

## 0. Status Terkini (15 Des 2026)

| Batch | Modul | Status | Bukti |
|---|---|---|---|
| 1 — Fondasi | OPS, AUTH, DOC, PROF, JOB | **LULUS** | gate 26/26 (`EXEC-007`) |
| 2 — Alur Demo Utama | PLAN, INT, EVAL, REP, DEMO | **LULUS** | gate 28/28 (`EXEC-008`) |
| 3 — Suara & Maskot | SPCH (+ MASC FE) | **BERIKUTNYA** | belum dikerjakan |
| 4 — Retensi & Polesan | HOME, SET, CAR (+ SYS) | belum | boleh paralel dengan Batch 3 |
| 5 — Stretch | lintas modul | belum | hanya bila waktu tersisa |

Commit lokal: Batch 1 = `cffec6b`, Batch 2 = `3d918bd`. **Belum di-push** ke
`origin` (`https://github.com/gloomsgluyy/interviu`) — push adalah keputusan
pemilik repo, bukan default agent.

### Dokumen yang harus dibaca lebih dulu

| Urutan | Dokumen | Isi |
|---|---|---|
| 1 | `docs/03_RUNBOOK.md` (file ini) | cara jalan, status, gotcha |
| 2 | `docs/EXECUTION_LOG.md` | entri `EXEC-001`…`EXEC-009` — **keputusan + alasan + bukti** |
| 3 | `docs/00_SRS_INDEX.md` §5 | registri wiring 43 API ID + status `Verified` |
| 4 | `docs/srs/be/<MODUL>_BE.md` | kontrak endpoint yang sedang dikerjakan |
| 5 | `docs/02_BATCH_ROADMAP.md` | urutan batch + gate keluar per batch |
| 6 | `docs/00_CODEBASE.md` | standar kode, kontrak API, jebakan DB |
| 7 | `docs/00_TECH_STACK.md` | TS-01…TS-13 + tabel environment variable |

> Aturan `AI_RULES.md` §1 tetap berlaku: **jangan berasumsi isi dokumen.**
> Kalau ada yang tidak terbaca, laporkan ke user.

---

## 1. Setup (sekali saja)

```bash
npm install
cp .env.example .env.local
```

Isi `.env.local` lalu jalankan. `DATABASE_URL` diambil utuh dari Dashboard
Supabase → **Connection** → *Supavisor (transaction)*. Password mengandung
karakter khusus yang wajib di-URL-encode. Host direct `db.<REF>.supabase.co`
**tidak resolve** di proyek ini — hanya pooler yang bisa dipakai.

```bash
npm run db:seed:demo
```

Skrip di atas menyiapkan akun juri demo secara idempotent (aman diulang).
`POST /api/auth/demo` hanya aktif bila `DEMO_JUDGE_ENABLED=true` **dan** akun
sudah di-seed. Password akun juri dibaca dari `DEMO_JUDGE_PASSWORD`
(default `InterviU#Juri2026`) — variabel ini hanya dipakai skrip seed, bukan
oleh `lib/env.ts`.

---

## 2. Menjalankan Aplikasi

```bash
npm run dev -- --port 3100
```

Cek kesiapan:

```bash
curl http://localhost:3100/api/health
```

Bentuk jawaban yang diharapkan:

```json
{"data":{"status":"ok","database":"up","providers":{"llm":"configured"}}}
```

`database: "up"` berarti koneksi pooler berhasil. `llm: "configured"` hanya
memastikankan `LLM_API_KEY` terisi — bukan bukti model bisa dihubungi.

---

## 3. Perintah Harian

| Tujuan | Perintah |
|---|---|
| Type check | `npm run typecheck` |
| Lint | `npm run lint` |
| Test (16 berkas / 137 test) | `npm run test` |
| Build | `NEXT_DIST_DIR=.next-gate npm run build` |
| Smoke test LLM | `npm run llm:smoke` |
| Migrasi DB | `npm run db:migrate` / `db:generate` / `db:push` |
| Studio DB | `npm run db:studio` |

`NEXT_DIST_DIR=.next-gate` dipakai supaya `next build` tidak menimpa artefak
`next dev` yang sedang berjalan. Folder `.next-gate/` sudah di-ignore.

---

## 4. Menjalankan Gate

Gate butuh dev server aktif di port yang sama dengan `GATE_BASE`.

```bash
# Batch 1 - 26 gate (API + ai_runs + llm:smoke)
GATE_BASE=http://localhost:3100 npm run gate:batch1

# Batch 2 - 28 gate (25 API + test + lint + build)
GATE_BASE=http://localhost:3100 npm run gate:batch2

# Versi ringkas: hanya 25 gate API, tanpa test/lint/build
GATE_BASE=http://localhost:3100 npm run gate:batch2 -- --api-only
```

### Aturan menjalankan gate

1. **Timeout shell minimal 1.500.000 ms** (~25 menit). Gate penuh memakai
   ~31 panggilan LLM dan berlangsung **6-8 menit**. Batas default 120 detik
   akan membunuh gate di tengah jalan.
2. **Gate memakai user baru tiap run** (`gate2+<timestamp>@interviu.local`).
   Ini wajib: kuota produk adalah **3 sesi/hari** dan **40 panggilan AI/hari**
   per user, sedangkan gate membuat 4 sesi dan ~31 panggilan. Sesi lama akan
   ditolak `429 QUOTA_EXCEEDED`.
3. Gate **menghapus** baris `usage_counters` milik akun uji itu sendiri
   (`delete from usage_counters where scope_key = $1`) supaya kuota sesi
   terpuaskan di tengah run.
4. Gate **tidak boleh** dijalankan paralel — database dan kuota saling menabrak.
5. Yang dibuktikan gate bukan "respons cepat", melainkan **LLM tidak ada di
   jalur request** (LLM = 3-16 detik). Batas 5 detik untuk respons `201`.
   Lihat `docs/02_BATCH_ROADMAP.md` §5.4.

---

## 5. Gotcha yang Sudah Terbukti Menyakitkan

Semua ini sudah ditemukan dan diperbaiki — **jangan ulangi**.

### 5.1 Database

| Gotcha | Aturan |
|---|---|
| Host direct Supabase tidak resolve | Selalu lewat **pooler** (`aws-0-ap-southeast-2.pooler.supabase.com:6543`) + `prepare: false` — PgBouncer mode transaction tidak mendukung prepared statement |
| `postgres` v4 menolak objek `Date` mentah | Kirim `.toISOString()` + cast `::timestamptz` |
| Parameter numerik *untyped* (OID 0) | Setiap perbandingan numerik antar-parameter wajib cast `$1::int <= $2::int`. Tanpa cast, `"11" > "10000000"` secara leksikografis |
| `drizzle-kit` rename kolom butuh TTY | Prompt konfirmasi tidak jalan di environment non-interaktif. **Gunakan pendekatan 2 migrasi**: migrasi `ADD COLUMN` dulu, migrasi `DROP COLUMN` belakangan |
| `lib/env.ts` fail-fast saat module load | `AUTH_SECRET` < 32 karakter atau `DATABASE_URL` kosong membuat **seluruh build/dev mati**, bukan cuma satu route. Pesan error menyebut nama variabel, nilainya tidak pernah dicetak |

Detail jebakan SQL: `docs/00_CODEBASE.md` §11. Regresinya dijaga
`tests/quota-sql.test.ts`.

### 5.2 LLM

| Gotcha | Aturan |
|---|---|
| `gpt-6-luna` tanpa batas penalaran bisa **57 detik** | `LLM_REASONING_EFFORT=low` (default) memangkas jadi 10-16 detik. Naikkan ke `medium` hanya bila kualitas keluaran jelas kurang |
| `LLM_TIMEOUT_MS` terlalu kecil mematikan fallback | Default **45 detik**. Pada 20 detik model fallback ikut gagal |
| Model reasoning menyisipkan blok penalaran sebelum JSON | Selalu lewat `extractJsonPayload()` (`lib/providers/llm/json.ts`) — jangan mencari kurung pertama secara naif |
| Skema ketat = satu model jadi gagal | Skema keluaran LLM harus **toleran**; normalisasi (slot, bobot, jumlah topik) dikerjakan di kode. Lihat `lib/domain/plan.ts` |

### 5.3 Script standalone (tsx)

Skrip di `scripts/` memuat `.env.local` sendiri lewat `dotenv` **sebelum**
mengimpor modul aplikasi. Impor `@/lib/*` yang menyentuh env **wajib dinamis**:

```ts
import { config as loadEnvFile } from "dotenv";

loadEnvFile({ path: [".env.local", ".env"] });

async function main() {
  const { db } = await import("@/lib/db"); // WAJIB dinamis
  // ...
}
```

Kalau impor dibuat statis, `lib/env.ts` dievaluasi lebih dulu dan skrip gagal
dengan "Konfigurasi environment tidak valid".

### 5.4 Windows / PowerShell

| Gotcha | Solusi |
|---|---|
| `$pid` adalah variabel **read-only** di PowerShell | Pakai nama lain, mis. `$procId` |
| `workdir` salah ketik membuat "Working directory does not exist" | Salin path persis dari user |
| Backtick dan `$` di dalam `node -e "..."` jadi kacau | Tulis probe sebagai **file** lewat patch tool, bukan inline shell |
| `git commit -F -` dengan here-string gagal | Tulis pesan commit ke file, lalu `git commit -F <file>` |
| Multi-hunk patch pada file non-ASCII bisa gagal cocok | Verifikasi karakter non-ASCII dengan `Select-String` sebelum commit |

---

## 6. Alur Menambah Fitur

1. Baca SRS modul terkait (`docs/srs/be/<MODUL>_BE.md`) + `docs/00_CODEBASE.md`.
2. Tulis **unit test** dulu untuk logika murni (skor, verifikasi kutipan,
   normalisasi domain). Bagian yang menyentuh LLM diuji lewat
   `LLM_PROVIDER_MODE=stub`.
3. Kerjakan **domain** (`lib/domain/`) -> **prompt** (`lib/prompts/`) ->
   **service** (`lib/<domain>/`) -> **route** (`app/api/`).
4. Skor tetap dihitung di kode. LLM hanya mengembalikan komponen mentah.
5. Tulis **gate** di `scripts/gate-batchN.ts` - harus observable lewat `curl`.
6. Update dokumen: `docs/00_SRS_INDEX.md` §5 (wiring),
   `docs/srs/be/*.md` (status FR), `docs/02_BATCH_ROADMAP.md` (gate keluar
   batch), `docs/EXECUTION_LOG.md` (entri baru, format `AI_RULES.md` §5.2).
7. `npm run typecheck && npm run lint && npm run test` harus hijau sebelum
   commit. Gate penuh wajib hijau juga kalau ada endpoint baru.

### Larangan yang tidak bisa ditawar

- Skor **tidak pernah** berasal dari LLM.
- Koreksi **tidak pernah** dikirim ke user tanpa verifikasi kutipan terhadap
  teks jawaban asli.
- Prompt evaluator **dilarang** menilai usia, gender, suku, aksen etnis, atau
  sifat kepribadian.
- Semua query wajib di-scope `user_id`; sumber daya milik user lain -> **404**
  (bukan 403).
- Prompt dan dokumen user dibungkus delimiter data
  (`<<<LABEL>>> ... <<<END LABEL>>>`).
- `ai_runs` **metadata saja** - tidak ada isi CV/jawaban/percakapan.
- Tidak ada variabel rahasia di sisi client; tidak ada prefix `NEXT_PUBLIC_`
  untuk rahasia.
- Teks saja yang disimpan. Tidak ada kolom/tabel audio atau berkas.

---

## 7. Kalau Ada yang Mencurigakan

| Gejala | Cek |
|---|---|
| `database: "down"` di health | `DATABASE_URL` benar + pakai pooler + password ter-URL-encode |
| Semua panggilan LLM timeout | `LLM_REASONING_EFFORT` masih `low`? `LLM_TIMEOUT_MS` terlalu kecil? |
| `502 PROVIDER_UNAVAILABLE` di semua endpoint AI | `DEMO_ONLY=true`? Atur `false` |
| `429 QUOTA_EXCEEDED` saat gate | User uji sudah habis kuota -> gate otomatis daftar user baru; kalau manual, tunggu reset hari WIB |
| Pertanyaan tidak muncul setelah kirim jawaban | Polling `GET /api/sessions/[id]/state`; `ensureSessionProgress` punya masa tenggang **90 detik** sebelum memperbaiki sesi |
| Build gagal dengan error environment | `lib/env.ts` fail-fast - baca nama variabel di pesan error |
| Skor terasa tidak konsisten antar sesi | Periksa `lib/scoring/calculator.ts` (kode, bukan LLM) dan `lib/evaluation/runner.ts` |
| Koreksi muncul padahal kutipan tidak ada di jawaban | `lib/verification/quote.ts` harus mengembalikan `verified`; status lain = `dropped` dan tidak boleh dikirim |

---

## 8. Riwayat Run Book

| Tanggal | Perubahan |
|---|---|
| 15 Des 2026 | Dibuat pada `EXEC-009` - penutupan dokumentasi Batch 1-2: status batch, perintah harian, gate, gotcha DB/LLM/script/Windows, alur menambah fitur, tabel diagnosis |
