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
- Repo `C:\Users\Glooms\Documents\Interviu`, branch `main`
- HEAD = `ef545a4 feat(fe): UI polish EXEC-010-031 — Quicksand font, StudyStreakCard, UsageMeter, sidebar, /practice hub, /history report dashboard, recharts, design system surface-shell`
- Working tree **bersih** (kecuali `next-env.d.ts` yang di-*rewrite* otomatis oleh `next dev` — normal, **jangan** diedit manual)
- **Backend belum ada sama sekali.** `app/api/**` kosong; tidak ada `lib/domain`, `lib/scoring`, `lib/db/schema.ts`, `lib/env.ts`, `drizzle/`. FE jalan **stub mode**: `USE_STUB_BE = process.env.NEXT_PUBLIC_USE_STUB_BE !== "false"` (default `true`). Semua data dari fixture di `hooks/*.ts`, bentuknya persis mengikuti DTO.
- Log eksekusi: **EXEC-033** adalah entri terakhir.

---

## Rute yang ada (16 total)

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
  (app)/history/page.tsx       → <ReportDashboardView /> (session list + chart + skills + feedback + summary)
  (app)/report/[sessionId]/    → <ReportDashboardView initialSessionId={sessionId} />
  (app)/room/[sessionId]/      Immersive interview room: floating nav, mascot+waveform, question card,
                                tips card, answer form, bottom control bar

components/
  layout/AppShell.tsx          Collapsible indigo sidebar (244px/68px) + motivational panel + mobile drawer
  ui/sidebar.tsx               Compound sidebar: Sidebar, SidebarHeader, SidebarNav, SidebarSection,
                                SidebarItem, SidebarFooter, SidebarToggle, useSidebar
  home/StudyStreakCard.tsx      Greeting + daily streak bar + weekly target ring + 26-week heatmap
  home/ScoreTrendPanel.tsx      Recharts LineChart (2 seri: Isi indigo, Bahasa sky)
  home/QuotaSummaryCard.tsx    UsageMeter kuota sesi harian
  home/ActiveSessionBanner.tsx  Banner sesi berjalan
  report/ReportDashboardView.tsx  Dashboard laporan: ActivityBlock | ComposedChart | SkillProgress |
                                  FeedbackHighlights | ScoreRing | SummaryBanner | NextSteps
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
  mascot/Mascot.tsx            SATU-SATUNYA tempat import robot-heads
  speech/VoiceRecorderBar.tsx  Rekam suara → transkrip via useTranscribeAudio
  speech/TtsPlayButton.tsx     Putar TTS via usePlayTts + SpeechSynthesis fallback
  eval/EvaluationSplitPanel.tsx  Panel evaluasi Isi vs Bahasa (di /room Latihan & /report)

lib/
  study-streak.ts              StudyDay type + buildStubStudyDays helper
  score-trend.ts               createScoreTrendScale, formatScoreTrendDay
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
  use-speech.ts     useTranscribeAudio, usePlayTts
  use-home.ts, use-career.ts, use-settings.ts, use-demo.ts

types/
  api.ts, auth.ts, document.ts, profile.ts, job.ts, plan.ts, interview.ts,
  evaluation.ts, report.ts, speech.ts, home.ts, career.ts, settings.ts, demo.ts
```

---

## Design System (ringkas)

**Font:** `Platypi` (`.font-serif-display` — heading/H1 saja) + `Quicksand` (body/UI) + `Noto Sans JP` (teks Jepang)

**Token warna utama:**
```
--color-primary:        #2f29a6   (Deep Indigo — CTA, active state)
--color-primary-hover:  #25208a
--color-on-surface:     #1d1b5e   (teks utama, sidebar bg)
--color-secondary:      #47457c   (teks sekunder)
--color-surface-tint:   #e6f0fb   (sky tint lembut)
--color-surface-mist:   #eef1f8   (panel sekunder)
--color-border:         #cbd5e1
--color-border-subtle:  #e2e8f0
--surface-tile-deep:    #1d1b5e   (dark indigo tile — FinancialScoreSummaryCard)
```

**Radius:** `--radius-shell: 28px` (panel luar), `--radius-inner: 22px` (panel dalam)

**Kelas utility:**
- `.surface-shell` — outer tinted panel (bg + hairline shadow + 28px radius)
- `.surface-inner-card` — white inner card (1px inset + 22px radius)
- `.kpi-number` — Miranda Sans/Quicksand medium tight (angka statistik)
- `.card-title-sans` — section heading 15px semibold
- `.font-serif-display` — Platypi untuk H1/display saja
- `.custom-scrollbar` — scrollbar tipis untuk sidebar/daftar

**Room page background:** `#F4F1FF` (lavender — hanya di `/room`, bukan token global)

---

## Stack (sudah terpasang)

```
Next.js 16.5.1 (App Router, Turbopack) · React 19.3 · TypeScript strict
Tailwind CSS 4 · HeroUI v3 (@heroui/react 3.2.9) · TanStack Query v5
iconoir-react 7 · robot-heads 0.4 · recharts · zod 4 · drizzle-orm (belum dipakai)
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
5. **Setiap unit kerja wajib menambah satu entri `docs/EXECUTION_LOG.md`**, ID berurutan. Berikutnya **`EXEC-034`**.
6. **Log harus jujur.** Partial = belum tuntas, bukan Done.
7. Versi Next.js — baca `node_modules/next/dist/docs/` sebelum menulis kode (wajib per `AGENTS.md`).
8. Audit wajib tiap serah-terima: `lucide-react` = 0, nested `<button>` = 0, `robot-heads` hanya di `components/mascot/`.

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
- Warning dev-only: `A PressResponder was rendered without a pressable child.` (HeroUI v3 `Modal`/`AlertDialog` controlled) — kosmetik
- `<button>` mentah tersisa di luar halaman yang sudah diretrofit: `app/(app)/setup/page.tsx`, `app/(public)/login/page.tsx`, `app/(public)/register/page.tsx`, `components/doc/SupportingDocsList.tsx`, `components/eval/EvaluationSplitPanel.tsx`
- `useSessionsHistory` belum `placeholderData: keepPreviousData` → skeleton berkedip saat ganti filter
- Grafik tren skor belum punya padanan fokus keyboard (mouse hover only)
- `/room` timer masih hardcode `seconds={90}` — akan disambungkan ke session timer saat BE ready
- `/room` mic/audio toggle di bottom control bar adalah visual state lokal — belum terhubung ke Web Audio API; tersambung saat BE + live integration dikerjakan
- `MoreHoriz` button di floating nav `/room` belum punya handler (placeholder)
- `[ISI]` `TS-02`…`TS-10` di `docs/00_TECH_STACK.md` §1 belum diputuskan user (auth lib, DB, LLM, UI kit, icon, validasi, PDF/DOCX, Azure, cron) → sisi BE belum bisa dibuka
- Sisi BE belum ada sama sekali (`app/api/**` kosong)

---

## Entri log terakhir

**EXEC-033** — Redesign `/room/[sessionId]` menjadi immersive interview room: floating nav, mascot+waveform stage, status heading dinamis, audio indicators, question card, tips card, answer form, bottom control bar. Build 16 routes clean.

Entri berikutnya: **EXEC-034**.

---

## Kalimat pembuka

> "Siap. EXEC-033 adalah log terakhir, working tree bersih. Apa yang dikerjakan berikutnya — wireframe baru, halaman lain, atau mulai sisi BE?"
