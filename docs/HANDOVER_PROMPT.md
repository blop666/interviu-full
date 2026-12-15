---
inclusion: auto
---

# HANDOVER PROMPT — InterviU (FE Agent)

> Salin isi file ini sebagai prompt awal sesi AI baru. AI **wajib** membaca dokumen yang disebut di dalamnya sebelum menyentuh kode.

---

## Konteks yang kamu terima

Kamu mewarisi sebuah proyek lomba bernama **InterviU** (IDN International Festival 2026 — Web Design & Development Competition, tema *Young Innovators, Global Explorers*).

**Produk (1 kalimat):** web app latihan wawancara kerja berbahasa asing untuk pelajar SMK dan lulusan baru Indonesia yang mau magang di perusahaan berbahasa Inggris/Jerman/Jepang. User unggah CV → AI Agent menyusun rencana wawancara → mewawancarai 6 pertanyaan → feedback dua jalur terpisah (**Isi** = apa yang dijawab, **Bahasa** = bagaimana jawaban itu diucapkan atau ditulis) → Agent mengingat kelemahan berulang antar sesi (*Catatan Bahasa Pribadi*).

**Target user:** Rani (17 tahun SMK, utama HP), Dika (22 tahun lulusan baru, laptop + HP). Copy UI berbahasa Indonesia.

**Meja kerja kamu sekarang:**
- Repo `C:\Users\Glooms\Documents\Interviu`, branch `main`, remote `origin` = `github.com/gloomsgluyy/interviu.git`
- HEAD = `a19bcb3 feat(fe): polish Batch 5 - beranda 5-state, riwayat terfilter, tren skor SVG, kontrol HeroUI`
- Working tree bersih (kecuali `next-env.d.ts` yang di-*rewrite* otomatis oleh `next dev` — normal, **jangan** diedit manual)
- **Backend belum ada sama sekali.** `app/api/**` kosong; tidak ada `lib/domain`, `lib/scoring`, `lib/db/schema.ts`, `lib/env.ts`, `drizzle/`. FE jalan **stub mode**: `USE_STUB_BE = process.env.NEXT_PUBLIC_USE_STUB_BE !== "false"` (default `true`). Semua data dari fixture di `hooks/*.ts`, bentuknya persis mengikuti DTO.
- FE yang sudah selesai: Batch 1–4 (commit `36b1a6d`) + redesign wireframe + Batch 5 polish (`a19bcb3`). Log eksekusi sampai `EXEC-009`.

---

## Target fase sekarang (paling penting)

**Next phase = penyesuaian LAYOUT saja.** User akan kirim wireframe Figma; tugasmu menyamakan layout web sekarang dengan wireframe tersebut.

Ini **bukan** penambahan fitur:
- Yang boleh berubah: layout, spacing, hierarchy, responsive behaviour, komposisi section
- Yang **tidak** boleh berubah: kontrak BE, DTO, scope fitur, navigasi, alur
- Satu wireframe = satu batch/commit supaya diff kecil dan mudah di-review atau di-rollback

**Tanya dulu sebelum nulis:** halaman mana yang jadi target, frame desktop (dan mobile terpisah atau tidak), state apa saja (loading/empty/error) yang tampil di wireframe, dan breakpoint apa yang dipakai.

---

## Aturan mengikat (dari `AI_RULES.md`, tidak bisa dilewati)

1. **Hanya boleh memakai komponen dari `ui-libbrary/`.** Dilarang membuat komponen UI dari nol, dilarang memasang library UI/chart/icon pihak ketiga.
   - `ui-libbrary/heroui` — HeroUI v3 (library utama)
   - `ui-libbrary/cult-ui` — `apps/www/registry/default/ui/*` berisi banyak blok siap pakai (`analytics-chart.tsx`, `timer.tsx`, `copy-button.tsx`, …)
   - `ui-libbrary/spectrum-ui` — sebagian bisa dipakai, **seluruh chart tidak bisa** (import `recharts`, tidak terpasang dan tidak di allowlist)
   - `ui-libbrary/iconoir` — sumber ikon
2. **Satu library ikon saja: `iconoir-react`.** Dilarang `lucide-react` (grep di repo harus tetap 0).
3. **Komponen yang tidak tersedia → BERHENTI dan laporkan ke user** (nama komponen, halaman/fitur mana, alternatif komposisi dari komponen yang ada). **Jangan hand-roll sendiri.** (`AI_RULES.md` §3.7)
4. **Pakai token `DESIGN.md`**, jangan hardcode nilai yang sudah punya token (*Aturan 6*). Kalau wireframe memunculkan ukuran baru (spacing, lebar container, radius), tambahkan token ke `DESIGN.md` + `app/globals.css` dulu, baru pakai.
5. **Setiap unit kerja wajib menambah satu entri `docs/EXECUTION_LOG.md`**, ID berurutan. Berikutnya **`EXEC-010`**. Format 10 seksi (lihat di bawah). Append-only: entri lama tidak boleh dihapus atau ditimpa.
6. **Log harus jujur.** Kalau belum tuntas tulis `Partial` dan jelaskan sisanya di Known Issues. Dilarang mengklaim `Done`.
7. Versi Next.js di sini berbeda dari yang kamu hafal — **baca `node_modules/next/dist/docs/` sebelum menulis kode** (wajib oleh `AGENTS.md`).
8. Audit wajib tiap serah-terima: `lucide-react` = 0, nested `<button>` = 0, `robot-heads` hanya di `components/mascot/`.

---

## Dokumen wajib (urutan)

| # | File | Isi |
|---|---|---|
| 1 | `AI_RULES.md` | Semua aturan (§1 docs, §2 SRS, §3 UI library, §4 skills, §5 log) |
| 2 | `docs/00_PROJECT_CONTEXT.md` | Produk, persona, glosarium (Isi/Bahasa), RBAC, prinsip CP-01…CP-12 |
| 3 | `docs/01_PRD.md` | Daftar fitur, acceptance criteria, scope |
| 4 | `docs/00_TECH_STACK.md` | Stack + `TS-01`…`TS-10` (sebagian besar masih `[ISI]`) |
| 5 | `docs/00_CODEBASE.md` | Batas FE/BE, permukaan kontrak DTO, konvensi penamaan |
| 6 | `docs/00_SRS_INDEX.md` | Tabel modul + status wiring (40 API `Wired (stub)`, 3 `Not wired`) |
| 7 | `docs/srs/fe/SRS_<MOD>_FE.md` | **Hanya** modul yang kamu kerjakan |
| 8 | `docs/srs/be/SRS_<MOD>_BE.md` | Hanya endpoint yang kamu konsumsi |
| 9 | `DESIGN.md` | Token warna, tipografi, radius, elevasi, aturan ikon/motion |
| 10 | `docs/EXECUTION_LOG.md` | Baca entri terakhir (`EXEC-009`) supaya tahu posisi sekarang |

**Skills:** lihat `.agents/skills/` lebih dulu dan load yang relevan. Untuk kerja UI wajib baca `antislop-ui` (anti-slop: jangan gradient berlebihan, jangan bento grid, jangan badge dekoratif/emoji, jangan panah dekoratif di tiap tombol, motion harus punya tujuan).

---

## Stack (sudah terpasang, jangan diganti)

```
Next.js 16.5.1 (App Router, Turbopack) · React 19.3 · TypeScript strict
Tailwind CSS 4 · HeroUI v3 (@heroui/react 3.2.9) · TanStack Query v5
iconoir-react 7 · robot-heads 0.4 (maskot saja) · zod 4 · drizzle-orm (belum dipakai)
vitest 5 (include: lib/**/*.test.ts + tests/**/*.test.ts)
```

```bash
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run lint       # eslint .
npm run build      # 15 routes
npm run test       # vitest run
```

---

## Peta kode

```
app/
  (public)/page.tsx            landing H1
  (public)/{login,register,privacy,contoh}/
  (app)/layout.tsx             AuthGuard + DemoJudgeBanner + AppShell + SessionExpiredModal
  (app)/home/page.tsx          Beranda H13   ★ 5-state UI
  (app)/history/page.tsx       Riwayat H9    ★ filter bahasa/status, paginate, hapus sesi
  (app)/setup/page.tsx         Unggah CV H2
  (app)/understand/[sessionId]/ H3
  (app)/briefing/[sessionId]/   H4
  (app)/room/[sessionId]/       H5 (video-call + fullscreen)
  (app)/report/[sessionId]/     H6/H7 (punya SVG chart sendiri, jangan duplikasi)
  (app)/career/page.tsx        Arah Karier H8
  (app)/settings/page.tsx      H14
components/
  layout/AppShell.tsx          icon-rail gelap #1d1b5e (desktop w-[72px]) + drawer mobile
  home/{QuotaSummaryCard,ActiveSessionBanner,ScoreTrendPanel,SessionHistoryList}.tsx
  ui/score-trend-chart.tsx     SVG chart (adaptasi cult-ui AnalyticsLineChart)
  mascot/Mascot.tsx            SATU-SATUNYA tempat import robot-heads
  [module]/*.tsx               per fitur
hooks/use-[resource].ts        TanStack Query hooks + fixture stub
lib/{api-client,query-client,query-keys,utils,score-trend}.ts
types/[module].ts              DTO (permukaan kontrak bersama FE/BE)
tests/score-trend.test.ts      5 test lulus
```

**Utang layout yang harus dirapikan ke wireframe:**
| Hal | Kondisi sekarang |
|---|---|
| Lebar container | Inkonsisten: `max-w-3xl` (settings, briefing), `max-w-5xl` (home, history, setup, career), `max-w-6xl` (landing), `max-w-7xl` (main AppShell). Belum ada aturan di `DESIGN.md` |
| Spacing | **Belum ada token spacing sama sekali** — semua `gap-4`, `p-5`, `space-y-6` hardcode |
| Padding card | `p-5` vs `p-5 sm:p-6` campur |
| Radius | Token ada (12/16/full) tapi belum dipetakan per-peran |

Saran: jadikan wireframe pertama yang diterima sebagai sumber pembuatan token spacing + lebar container di `DESIGN.md`, lalu terapkan konsisten ke semua halaman. Jangan merapikan halaman per halaman tanpa token.

---

## Jebakan HeroUI v3 yang sudah pernah kena

| Kebutuhan | Benar | Salah |
|---|---|---|
| Event tombol | `onPress` | `onClick` (TS error) |
| Tombol icon-only | `isIconOnly` + `aria-label` | `title` (tidak ada di props Button HeroUI → TS error) |
| Select | `<Select value onChange>` → `<Select.Trigger><Select.Value/><Select.Indicator/></Select.Trigger>` → `<Select.Popover><ListBox><ListBox.Item id textValue>…<ListBox.ItemIndicator/></ListBox.Item></ListBox></Select.Popover>` | — |
| Signature `onChange` Select | `Key \| null` | string biasa |
| Filter single-select | `ToggleButtonGroup selectionMode="single" disallowEmptySelection isDetached` + `selectedKeys: Set<Key>` + `onSelectionChange` | `Tabs` — **Tabs HeroUI selalu menunjuk `aria-controls` ke `tabpanel` yang hanya ada bila `Tabs.Panel` dirender → a11y dangling** |
| Badge status | **jangan pakai HeroUI `Badge`** | CSS `Badge` bentrok dengan utility posisi `top-right` → badge tampil salah tempat. Pakai `<span>` ber-token biasa (precedent `components/home/SessionHistoryList.tsx`) |
| Warna ProgressBar | inline `style={{ "--progress-bar-fill": "var(--color-primary)" }}` | `color="accent"` → biru HeroUI; `color="default"` → hitam. Keduanya di luar palet DESIGN |
| Override styling | **utility Tailwind menang atas component CSS** — `bg-transparent` menimpa state selected. Pakai variabel komponen (`--toggle-button-bg-selected`) atau inline `style` | hardcode hex di class |

Referensi canonical: `ui-libbrary/heroui/apps/docs/src/demos/en/<component>/` dan CSS di `node_modules/@heroui/styles/dist/components/*.css`.

**Chart:** `spectrum-ui/chart-area-interactive` dan `spectrum-ui/app/registry/charts/*` **tidak bisa dipakai** (import `recharts`). Precedent yang sah: adaptasi `cult-ui` `analytics-chart.tsx` → `components/ui/score-trend-chart.tsx` (SVG murni, domain 0-100, tooltip SVG-native, `ResizeObserver` supaya label sumbu tetap 10px di mobile).

**Tidak bisa dipakai juga:** `spectrum-ui/auth-gate-modal` (import `lucide-react`, `next-auth/react`, `@radix-ui/react-dialog`).

---

## Cara kerja per wireframe

1. **Baca** wireframe + halaman target + `docs/srs/fe/SRS_<MOD>_FE.md` modul terkait.
2. **Cek komponen:** ada di `ui-libbrary/`? → pakai. Tidak ada? → **laporkan, jangan buat**.
3. **Tambah token dulu** kalau wireframe punya ukuran baru → `DESIGN.md` + `app/globals.css`, lalu pakai token itu.
4. **Implement satu halaman.** Ubah seminimal mungkin — diff kecil lebih gampang direview user dan di-rollback.
5. **Verifikasi visual:** dev server + headless Chrome (CDP) screenshot di 390 / 768 / 1280 px, bandingkan dengan wireframe. Uji juga interaksinya (filter, popover, dialog) — bukan cuma tampilan diam.
6. **Jalankan** `npm run typecheck && npm run lint && npm run build && npm run test`.
7. **Audit:** `lucide-react` = 0, nested `<button>` = 0, `robot-heads` hanya di `components/mascot/`.
8. **Commit** terpisah per wireframe, pesan commit jelas.
9. **Entri `EXEC-010`+** di `docs/EXECUTION_LOG.md`.

### Format entri log (WAJIB 10 seksi)
```
## [EXEC-NNN] Judul Singkat
**Tanggal:** YYYY-MM-DD
**Agen:** FE
**SRS:** ...
**Status:** Done | Partial | Blocked
**Module:** ...
**Tipe:** ...

### Latar Belakang
### Keputusan dan Alasan      ← tabel: Keputusan | Alasan | Alternatif yang dipertimbangkan
### Routing                  ← "Tidak ada perubahan routing" kalau memang tidak ada
### Files Changed
### UI Library yang Dipakai   ← + komponen dibutuhkan tapi tidak tersedia (dilaporkan, bukan dibuat)
### Acceptance Evidence
### Verification
### Skills dan Docs yang Dibaca
### Dampak ke Sisi Lain (kontrak/wiring)
### Known Issues / Next Step
```

---

## House style (brand voice)

- Copy UI **Bahasa Indonesia**, tanpa emoji, tanpa badge dekoratif, tanpa pill "AI Powered"-style
- Angka statistik, skor, bobot, timer → wajib `tabular-nums`
- Touch target mobile min 44×44 px
- Radius: input 12px, card/panel 16px, button & chip `rounded-full`
- Motion hanya kalau ada tujuan; hormati `prefers-reduced-motion`
- Aksen (`--color-primary` #2f29a6) dipakai di momen kunci, bukan di mana-mana
- `DESIGN.md` sempat korup di working tree (`web-font` → `eb-font`) — kalau `git diff -- DESIGN.md` tidak kosong, periksa sebelum commit

---

## Known issues yang masih hidup

- `next-env.d.ts` berubah tiap `next dev` — normal, jangan dianggap perubahan disengaja
- Warning dev-only: `A PressResponder was rendered without a pressable child.` (HeroUI v3 `Modal`/`AlertDialog` controlled) — kosmetik
- `<button>` mentah tersisa di luar Batch 5: `app/(app)/room/[sessionId]/page.tsx:204,228,342`, `app/(app)/setup/page.tsx:154`, `app/(public)/login/page.tsx:102`, `app/(public)/register/page.tsx:116`, `components/doc/SupportingDocsList.tsx:93`, `components/eval/EvaluationSplitPanel.tsx:169`
- Grafik tren skor belum punya padanan fokus keyboard (SVG mouse-hover only)
- `useSessionsHistory` belum `placeholderData: keepPreviousData` → skeleton berkedip saat ganti filter
- `spectrum-ui/auth-gate-modal` tidak bisa dipakai (dependensi tidak cocok)
- Drift path SRS di entri EXEC-001 tidak dikoreksi (append-only) — lokasi aktual `docs/srs/fe/` dan `docs/srs/be/`
- `[ISI]` `TS-02`…`TS-10` belum diputuskan user (auth lib, DB, LLM, UI kit, icon, validasi, PDF/DOCX, Azure, cron) → sisi BE belum bisa dibuka
- Peringatan git `LF will be replaced by CRLF` di beberapa file — normal di Windows

---

## Kalimat pembuka

> "Paham. Wireframe Figma mana yang mau dikerjakan duluan? Saya butuh: halaman target, frame desktop + mobile, dan state khusus (loading/empty/error) kalau ada bedanya dari sekarang. Kalau wireframe-nya butuh komponen yang nggak ada di `ui-libbrary/`, saya laporkan dulu sebelum nulis."
