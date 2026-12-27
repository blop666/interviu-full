---
inclusion: auto
---

# HANDOVER PROMPT — InterviU (FE Agent)

> Salin isi file ini sebagai prompt awal sesi AI baru. AI **wajib** membaca dokumen yang disebut di dalamnya sebelum menyentuh kode.

---

## Konteks yang kamu terima

Kamu mewarisi sebuah proyek lomba bernama **InterviU** (IDN International Festival 2026 — Web Design & Development Competition, tema *Young Innovators, Global Explorers*).

### Snapshot terbaru (27 Desember 2026)

- Branch `main` tersinkron dengan `origin/main` pada commit `7cac753`.
- FE+BE sudah menjadi satu aplikasi Next.js monorepo; jangan gunakan catatan lama
  di bawah yang menyebut `app/api/**` kosong atau seluruh rute masih `Pending`.
- Validasi terakhir: typecheck pass, lint pass, dan 35 test files / 291 tests pass.
- Perubahan UX terbaru: motion seluruh section landing dengan visible fallback dan
  reduced-motion, feedback loading CV yang aksesibel di `/career`, fakta CV tanpa pill
  background, serta status analisis Visi yang dipusatkan di kartu pertanyaan agar tidak
  overlap.
- Export PDF server-side, live URL, browser matrix, Lighthouse, dan verifikasi
  deployment masih merupakan pekerjaan submission, bukan fitur yang boleh diklaim
  selesai.

Gunakan `docs/03_RUNBOOK.md`, `docs/00_SRS_INDEX.md`, dan `docs/EXECUTION_LOG_FE.md`
sebagai sumber status terbaru. Bagian historis di bawah dipertahankan untuk konteks
handover lama.

**Produk (1 kalimat):** web app latihan wawancara kerja berbahasa asing untuk pelajar SMK dan lulusan baru Indonesia yang mau magang di perusahaan berbahasa Inggris/Jerman/Jepang. User unggah CV → AI Agent menyusun rencana wawancara → mewawancarai 6 pertanyaan → feedback dua jalur terpisah (**Isi** = apa yang dijawab, **Bahasa** = bagaimana jawaban itu diucapkan atau ditulis) → Agent mengingat kelemahan berulang antar sesi (*Catatan Bahasa Pribadi*).

**Target user:** Rani (17 tahun SMK, utama HP), Dika (22 tahun lulusan baru, laptop + HP). Copy UI berbahasa Indonesia.

**Meja kerja kamu sekarang:**
- Repo `C:\Users\Glooms\Documents\Interviu`, branch `main`
> Catatan historis berikut berasal dari baseline sebelum monorepo. Jangan gunakan
> sebagai status kerja saat ini; snapshot aktif ada di bagian "Snapshot terbaru" di
> atas dan di `docs/03_RUNBOOK.md`.
- Baseline lama: HEAD `bf55b6c`, working tree berisi perubahan kumulatif EXEC-035…EXEC-044.
- Baseline lama menyebut backend kosong dan FE berjalan dalam stub mode. Itu sudah
  tidak berlaku setelah merge FE+BE dan implementasi route di `app/api/**`.
- Log terakhir pada baseline lama adalah EXEC-044; log aktif sekarang berlanjut
  melalui `FE-EXEC-058` sampai `FE-EXEC-061` di `docs/EXECUTION_LOG_FE.md`.

---

## Rute yang ada pada baseline lama (dipertahankan untuk referensi)

| Rute | File | Status |
|---|---|---|
| `/` | `app/(public)/page.tsx` | Pending — Stub BE |
| `/login` | `app/(public)/login/page.tsx` | Pending — Stub BE |
| `/register` | `app/(public)/register/page.tsx` | Pending — Stub BE |
| `/privacy` | `app/(public)/privacy/page.tsx` | Pending — Stub BE |
| `/contoh` | `app/(public)/contoh/page.tsx` | Pending — Stub BE |
| `/home` | `app/(app)/home/page.tsx` | Pending — Stub BE |
| `/practice` | `app/(app)/practice/page.tsx` | Pending — Stub BE |
| `/setup` | `app/(app)/setup/page.tsx` | Pending — Stub BE |
| `/understand/[sessionId]` | `app/(app)/understand/[sessionId]/page.tsx` | Pending — Stub BE |
| `/briefing/[sessionId]` | `app/(app)/briefing/[sessionId]/page.tsx` | Pending — Stub BE |
| `/room/[sessionId]` | `app/(app)/room/[sessionId]/page.tsx` | Pending — Stub BE |
| `/report/[sessionId]` | `app/(app)/report/[sessionId]/page.tsx` | Pending — Stub BE |
| `/history` | `app/(app)/history/page.tsx` | Pending — Stub BE |
| `/career` | `app/(app)/career/page.tsx` | Pending — Stub BE |
| `/settings` | `app/(app)/settings/page.tsx` | Pending — Stub BE |
| `/_not-found` | `app/not-found.tsx` | Static |

---

## Peta komponen penting

```
app/
  (app)/layout.tsx             AuthGuard + DemoJudgeBanner + AppShell + SessionExpiredModal
  (app)/home/page.tsx          Beranda — StudyStreakCard (greeting+streak+heatmap) | ScoreTrendPanel (recharts)
                                        Catatan Bahasa | Arah Karier | QuotaSummaryCard (UsageMeter)
  (app)/practice/page.tsx      Hub latihan — launcher card, KpiCard 3-col, ProjectDataTable riwayat
  (app)/history/page.tsx       → <HistoryOverviewView /> (indeks sesi: KPI rata-rata + grafik batang
                                perbandingan antar sesi + filter status + ProjectDataTable)
  (app)/report/[sessionId]/    → <ReportDashboardView sessionId={sessionId} /> (hasil SATU wawancara:
                                identitas sesi, rincian skor, kurva per giliran, review per giliran)
  (app)/career/page.tsx        Hero 2 kolom (kartu "Profil aktif" + tile "Cara kerjanya" 3 langkah
                                bermaskot) → saran dimuat otomatis → kartu saran (indigo "Paling cocok"
                                + tinted) dengan blok "Contoh lowongan"
  (app)/room/[sessionId]/      Panggilan layar penuh: panggung Visi full, bar kontrol bawah
                                (Mic, Speaker, Akhiri); mic permanen, jawaban terkirim otomatis;
                                voice orb (bukan meter bar) di BAWAH maskot Visi, tanpa outline/teks;
                                panel obrolan non-modal di kanan bawah (Pertanyaan, Jawaban kita, Pengucapan)

components/
  layout/AppShell.tsx          Canvas putih polos + sidebar kaca (244px/68px) + motivational panel + mobile drawer
  layout/Wordmark.tsx          Logo (next/image) + teks "InterviU" — tone dark -> tile indigo,
                                tone light -> mark transparan (sidebar/footer gelap)
  ui/sidebar.tsx               Compound sidebar: Sidebar, SidebarHeader, SidebarNav, SidebarSection,
                                SidebarItem, SidebarFooter, SidebarToggle, useSidebar
  home/StudyStreakCard.tsx      Greeting + daily streak bar + weekly target ring + 26-week heatmap
  home/ScoreTrendPanel.tsx      Recharts LineChart (2 seri: Isi indigo, Bahasa sky)
  home/QuotaSummaryCard.tsx    UsageMeter kuota sesi harian
  home/ActiveSessionBanner.tsx  Banner sesi berjalan
  history/HistoryOverviewView.tsx Indeks sesi /history: KPI strip (KpiCard) | BarChart perbandingan
                                  antar sesi | SegmentedControlTabs filter status | ProjectDataTable
  report/ReportDashboardView.tsx  Laporan SATU sesi: header identitas | ScoreRing + bar | ComposedChart
                                  per giliran | SkillProgress | FeedbackHighlights | SummaryBanner |
                                  NextSteps | Accordion "Review per Giliran" (EvaluationSplitPanel)
  ui/activity-1.tsx            Session list (circle number, indigo left-border active, lang-tag, score pill)
  ui/progress.tsx              Progress, ProgressCircle, ProgressRadial
  ui/financial-score-cards.tsx  FinancialScoreSummaryCard (dark indigo banner + half-circle gauge)
  ui/line-charts-1.tsx         Re-export ChartContainer, ChartTooltip dari recharts wrapper
  ui/line-charts-4.tsx         ChartContainer, ChartLegend, ChartTooltip primitif bergaya shadcn
  ui/kpi-card.tsx              KPI card dengan delta pill + SVG area sparkline
  ui/segmented-control-tabs.tsx  SegmentedControlTabs (role=tablist)
  ui/astryx-selectable-card-group.tsx  SelectableCardGroup + SelectableCard (role=radiogroup)
  ui/project-data-table.tsx    Tabel riwayat percakapan & penilaian
  ui/sidebar.tsx               (lihat atas)
  ui/usage-meter.tsx           UsageMeter segmen interaktif + keyboard nav + hatched overflow
  ui/score-trend-chart.tsx     SVG chart adaptasi cult-ui (masih ada di ScoreTrendPanel lama — diganti recharts)
  ui/timer.tsx                 TimerRoot, TimerIcon, TimerDisplay
  ui/copy-button.tsx           CopyButton adaptasi cult-ui
  ui/thinking-orbs.tsx         Orb (WebGL agent avatar) — dipakai untuk status interviewer
                                DAN voice orb (level mikrofon) di panggung /room
  mascot/Mascot.tsx            SATU-SATUNYA tempat import robot-heads
  mascot/VisiMascot.tsx        SATU-SATUNYA tempat import visi-react (maskot /room)
  speech/TtsPlayButton.tsx     Putar TTS via useTtsSpeaker (BE blob + SpeechSynthesis fallback)
  interview/RoomChatPanel.tsx  Panel obrolan kanan bawah /room (Pertanyaan, Jawaban kita, Pengucapan)
  eval/EvaluationSplitPanel.tsx  Panel evaluasi Isi vs Bahasa + modal "Koreksi ini kurang tepat?"
                                 (dipakai di /report pada Accordion review per giliran)

lib/
  study-streak.ts              StudyDay type + buildStubStudyDays helper
  score-trend.ts               createScoreTrendScale, formatScoreTrendDay
  session-format.ts            STATUS_LABELS, LANG_NAME, LANG_LABEL, TOTAL_TURNS, formatShortDate
                                (dipakai /practice, /history, /report, /career)
  demo/stub-sessions.ts        Daftar sesi stub (sumber tunggal) + find/remove
  demo/stub-report.ts          buildStubReport(session) → laporan stub PER SESI (giliran + koreksi + pengucapan)
  demo/sample-sessions.ts      Fixture halaman publik /contoh (en-US, de-DE, ja-JP)
  api-client.ts                HTTP client + event bus auth:expired & quota:exceeded
  query-client.ts, query-keys.ts, utils.ts

hooks/
  use-auth.ts       useMe, useLogout, useRegister, useLogin, useConsentModal
  use-home.ts       useHomeSummary, useSessionsHistory (infinite query cursor pagination)
  use-interview.ts  useInterviewState, useSubmitAnswer, useAnswerHint, useStopSession
  use-evaluation.ts useAnswerEvaluation (polling 3s)
  use-plan.ts       usePlan, useBriefing
  use-report.ts     useSessionReport
  use-mascot-state.ts
  use-speech.ts     useTranscribeAudio, usePlayTts, useTtsSpeaker
  use-live-call.ts  Mode panggilan Room: mic permanen + VAD + auto transcribe/submit + TTS otomatis;
                    return { phase, level, voice, micError } — `voice` = bucket silent|soft|loud
                    (histeresis + amplop) untuk look voice orb
  use-home.ts, use-career.ts, use-settings.ts, use-demo.ts

types/
  api.ts, auth.ts, document.ts, profile.ts, job.ts, plan.ts, interview.ts,
  evaluation.ts, report.ts, speech.ts, home.ts, career.ts, settings.ts, demo.ts
```

Dokumen: `DESIGN.md` (design system v1.1 + §8 logo) · `docs/LOGO_SPEC.md` (panduan warna logo
untuk desainer) · `docs/BE_WIRING_GUIDE.md` (panduan wiring BE) · `docs/EXECUTION_LOG.md` (1 entri per unit kerja) · `docs/HANDOVER_PROMPT.md` (file ini).

---

## Design System (ringkas)

**Font:** `Platypi` (`.font-serif-display` — heading/H1 saja) + `Quicksand` (body/UI) + `Noto Sans JP` (teks Jepang)

**Token warna utama (sumber: `app/globals.css` = `DESIGN.md` §1):**
```
--color-page:           #ffffff   (kanvas aplikasi, putih polos)
--color-primary:        #3930b8   (Deep Indigo — CTA, active state)
--color-primary-hover:  #26225e
--color-on-surface:     #26225e   (teks utama, tile indigo tua)
--color-secondary:      #5b5f87   (teks sekunder, AA 5.31:1 di #efedff)
--color-tertiary:       #c9d0ff   (periwinkle — gradien/aksen)
--color-surface-tint:   #efedff   (panel lavender)
--color-surface-mist:   #f2f1fa   (panel sekunder)
--color-cream:          #f7f1ea   (nada hangat)
--color-border:         #cbd5e1   (kontrol/field)
--color-border-card:    #e5e5f0   (hairline kartu)
--color-border-subtle:  #efeff7   (divider)
--color-chart-secondary:#2563eb   (seri Bahasa, biru-600)
--color-chart-tertiary: #4f46e5   (seri meter tambahan)
```

**Radius:** `--radius-shell: 28px` (permukaan kartu, semua `card-*`), `--radius-inner: 22px` (well di dalam kartu)

**Kelas utility:**
- `.card-flat` — putih, hairline, bayangan halus (default kartu umum)
- `.card-glass` — kaca buram + glow (hanya di kanvas lavender)
- `.card-tinted` — gradien lavender, teks gelap (panel info/tips)
- `.card-cream` — isian hangat `#f7f1ea`
- `.card-gradient` / `.card-indigo` — gradasien indigo, teks putih
- `.card-outline` — garis putus-putus (empty state)
- `.card-glow` — modifier glow
- `.sidebar-glass` — sidebar kaca (blur + glow)
- `.kpi-number` — Miranda Sans/Quicksand medium tight (angka statistik)
- `.card-title-sans` — section heading 15px semibold
- `.font-serif-display` — Platypi untuk H1/display saja
- `.custom-scrollbar` — scrollbar tipis untuk sidebar/daftar

**Aturan:** satu permukaan = satu kartu. `surface-shell`/`surface-inner-card` (double outline) sudah dihapus — jangan dipakai lagi. Variasikan kelas kartu antar kartu dalam satu halaman.

**Komposisi per halaman (final):** `/practice` glass+indigo+cream+flat+tinted · `/history` glass+flat+tinted · `/report` flat+glass+tinted+indigo · `/home` flat+cream+tinted+glass · `/room` glass+flat+tinted+outline · `/settings` tinted+cream+flat+outline · `/career` flat+cream+indigo+tinted+outline · `/briefing`, `/understand`, `/setup`, `/contoh`, `/privacy` 2 jenis · `/login` & `/register` 1 jenis (shell auth).

**Inner well tanpa garis:** di dalam kartu, sub-panel/well/list-row tidak boleh punya `border`/`ring` sendiri (itu outline kedua). Pakai blok `bg` saja (`bg-[var(--color-surface-mist)]/NN`). Border hanya untuk kontrol (input, chip, tombol) dan `card-outline` untuk empty state.

**Sidebar:** warna utama ungu tua pekat (`--sidebar-bg` = `--color-on-surface` `#26225e`), gradien nada `--sidebar-gradient` (`#322d95` → `#26225e`) dipasang lewat `background-image` di `.sidebar-glass` — **jangan** menaruh gradient di `--sidebar-bg` (dipakai sebagai `background-color` → invalid → sidebar transparan). Item aktif = pill putih 14% (`--sidebar-active-bg`).

---

## Stack (sudah terpasang)

```
Next.js 16.5.1 (App Router, Turbopack) · React 19.3 · TypeScript strict
Tailwind CSS 4 · HeroUI v3 (@heroui/react 3.2.9) · TanStack Query v5
iconoir-react 7 · robot-heads 0.4 · visi-react 0.2 · recharts · zod 4 · drizzle-orm (belum dipakai)
vitest 5 (include: lib/**/*.test.ts + tests/**/*.test.ts)
```

```bash
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run lint       # eslint .
npm run build      # next build (16 routes)
npm run test       # vitest run (1 file, 5 tests — score-trend)
```

---

## Aturan mengikat (dari `AI_RULES.md`, tidak bisa dilewati)

1. **Hanya boleh memakai komponen dari `ui-libbrary/`.** Dilarang membuat komponen UI dari nol, dilarang memasang library UI/chart/icon pihak ketiga.
   - `ui-libbrary/heroui` — HeroUI v3 (library utama)
   - `ui-libbrary/cult-ui` — `apps/www/registry/default/ui/*` berisi banyak blok siap pakai
   - `ui-libbrary/spectrum-ui` — sebagian bisa dipakai; **chart spectrum-ui tetap tidak bisa** (import recharts sudah masuk allowlist tapi hanya via `line-charts-4.tsx`)
   - `ui-libbrary/iconoir` — sumber ikon
2. **Satu library ikon saja: `iconoir-react`.** Dilarang `lucide-react` (grep di repo harus tetap 0).
3. **Komponen tidak tersedia → BERHENTI dan laporkan ke user.**
4. **Pakai token `DESIGN.md`**, jangan hardcode nilai yang sudah punya token.
5. **Setiap unit kerja wajib menambah satu entri `docs/EXECUTION_LOG.md`**, ID berurutan. Berikutnya **`EXEC-049`**.
6. **Log harus jujur.** Partial = belum tuntas, bukan Done.
7. Versi Next.js — baca `node_modules/next/dist/docs/` sebelum menulis kode (wajib per `AGENTS.md`).
8. Audit wajib tiap serah-terima: `lucide-react` = 0, nested `<button>` = 0, `robot-heads` hanya di `components/mascot/Mascot.tsx`, `visi-react` hanya di `components/mascot/VisiMascot.tsx`.

---

## Jebakan HeroUI v3 yang sudah pernah kena

| Kebutuhan | Benar | Salah |
|---|---|---|
| Event tombol | `onPress` | `onClick` (TS error) |
| Tombol icon-only | `isIconOnly` + `aria-label` | `title` (tidak ada di props) |
| Select | compound: `<Select>` → `<Select.Trigger>` → `<Select.Popover>` → `<ListBox>` | flat API v2 |
| Signature onChange Select | `Key \| null` | string biasa |
| Filter single-select | `ToggleButtonGroup selectionMode="single" disallowEmptySelection isDetached` | `Tabs` → dangling aria-controls |
| Badge status | `<span>` ber-token (lihat `SessionHistoryList.tsx`) | HeroUI `Badge` (CSS conflict posisi) |
| Warna ProgressBar | inline `style={{ "--progress-bar-fill": "var(--color-primary)" }}` | `color="accent"` |
| Override styling | variabel komponen (`--toggle-button-bg-selected`) | utility Tailwind `bg-transparent` (menang) |

---

## Known issues yang masih hidup

- `next-env.d.ts` berubah tiap `next dev` — normal
- Warning dev-only: `A PressResponder was rendered without a pressable child.` (HeroUI v3 `AlertDialog` controlled di Room) — kosmetik
- `<button>` mentah masih ada (30 buah di 14 file, **tidak ada yang bersarang**): `components/home/StudyStreakCard.tsx` (5), `components/ui/feedback-rating-card.tsx` (4), `components/ui/sidebar.tsx` (3), `app/(app)/room/[sessionId]/page.tsx` (7), `components/interview/RoomChatPanel.tsx` (2), `app/(app)/setup/page.tsx`, `app/(public)/login/page.tsx`, `app/(public)/register/page.tsx`, `components/doc/SupportingDocsList.tsx`, `components/eval/EvaluationSplitPanel.tsx`, `components/layout/AppShell.tsx`, `components/ui/astryx-selectable-card-group.tsx`, `components/ui/segmented-control-tabs.tsx`, `components/ui/usage-meter.tsx` (1 masing-masing). `components/report/ReportDashboardView.tsx` kini 0.
- `useSessionsHistory` belum `placeholderData: keepPreviousData` → skeleton berkedip saat ganti filter
- Grafik tren skor belum punya padanan fokus keyboard (mouse hover only)
- `/room` timer masih hardcode `maxSeconds={120}` — akan disambungkan ke session timer saat BE ready
- `/room` mic/audio toggle di bottom control bar sudah terhubung ke loop RMS (`useLiveCall`) — Level kini ditampilkan lewat **voice orb** (bukan meter bar); ambang histeresis `0.045/0.018/0.015/0.008` belum di-tuning dengan mikrofon nyata
- `/room` bar kontrol bawah kini hanya 3 tombol (Mic, Speaker, Akhiri); Tips/Penilaian/Ringkasan tidak lagi ada di Room (penilaian ada di `/report`)
- `MoreHoriz` button di floating nav `/room` belum punya handler (placeholder)
- Card system sudah dipakai di 34 file. `card-glass` = panel frosted (chart, brief); auth/landing pakai `card-flat`
- `contoh_glass.md` (untracked) = referensi `GlassIcons` WebGL dari `@hugeicons`; gaya "glass" yang sesuai aturan = memakai `card-glass` yang sudah ada
- `[ISI]` `TS-02`…`TS-10` di `docs/00_TECH_STACK.md` §1 belum diputuskan user (auth lib, DB, LLM, UI kit, icon, validasi, PDF/DOCX, Azure, cron) → sisi BE belum bisa dibuka
- Sisi BE belum ada sama sekali (`app/api/**` kosong)

---

## Entri log terakhir

**EXEC-048** — Sinkronisasi SRS BE v1.1 (`SRS_HOME_BE`, `SRS_REP_BE`, `SRS_CAR_BE`, `SRS_INT_BE`, `SRS_SPCH_BE`, `00_SRS_INDEX.md`) agar sesuai UI terbaru (`/practice`, `/history` vs `/report`, auto-load `/career`, mode panggilan penuh `/room` + VAD/TTS), serta pembuatan panduan wiring `docs/BE_WIRING_GUIDE.md` (envelope, switch `NEXT_PUBLIC_USE_STUB_BE=false`, peta 43 API ID per Batch 1–4 beserta exact inline response shape dari `hooks/*.ts`). Entri sebelumnya EXEC-047: logo resmi + favicon web.

Entri berikutnya: **EXEC-049**.

---

## Kalimat pembuka

> "Siap. EXEC-048 adalah log terakhir (SRS BE v1.1 + panduan wiring `docs/BE_WIRING_GUIDE.md`). Working tree masih dirty belum di-commit — commit dulu, lanjut iterasi visual, atau buka sisi BE?"
