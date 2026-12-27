# SRS PLAN — Frontend
**Modul:** Rencana dan Briefing (`PLAN`) · **Feature PRD:** F-PLAN-01—06 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `98a739f`)
**SRS BE terkait:** `docs/srs/be/SRS_PLAN_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.5, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `PLAN` mencakup dua layar berurutan sebelum masuk ke Ruang Wawancara:
1. **Pahami** (`/understand/[sessionId]`, `H3`): Konfigurasi bahasa target (`en-US`, `de-DE`, `ja-JP`), level, mode (`Simulasi` vs `Latihan`), tampilan kecocokan CV–lowongan, susunan 6 topik berbobot, dan panel **Jejak Keputusan**.
2. **Briefing** (`/briefing/[sessionId]`, `H4`): Etiket budaya bahasa target + pengecekan mikrofon (`SPCH`) dengan tombol **"Mulai Wawancara"** (mode suara atau mode teks).

| Layar | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Pahami | H3 | `/understand/[sessionId]` | Wajib login + pemilik sesi | 2-kolom desktop (`lg:grid-cols-12`), stack di mobile |
| Briefing | H4 | `/briefing/[sessionId]` | Wajib login + pemilik sesi + rencana sudah ada | Centered `max-w-3xl` |

### Alur UX Utama
```text
Pengguna di /understand/[sessionId] (setelah Profil dikonfirmasi)
  → Pilih Bahasa Target (auto-suggest dari JOB jika ada), Level, dan Mode (Simulasi / Latihan)
  → Klik "Susun Rencana Wawancara" → POST /api/sessions/[sessionId]/plan
  → Tampilkan MatchSummaryCard + TopicsPlanList (6 topik berbobot) + DecisionTracePanel
  → Klik "Lanjut ke Briefing" → /briefing/[sessionId]
  → Tampilkan CulturalBriefingCard + MicCheckCard (SPCH)
  → Klik "Mulai Wawancara" (aktifkan AudioContext) → /room/[sessionId]
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Wizard / Step Progress | `ui-libbrary/cult-ui/.../ui/intro-disclosure.tsx` | Adaptasi untuk alur terpandu Pahami → Briefing (responsif Dialog di desktop & Drawer di mobile); bersihkan teks/gambar demo. |
| Panel Jejak Keputusan | `ui-libbrary/heroui`: `Accordion` / `Disclosure` (compound `AccordionItem`, `AccordionTrigger`, `AccordionPanel`) | Tampilkan fakta CV, syarat lowongan, dan catatan bahasa yang dipakai AI. |
| Kontrol Konfigurasi & Kartu | `ui-libbrary/heroui`: `Card`, `RadioGroup`, `Select`, `Button`, `Badge`, `Chip`, `ProgressBar`, `Skeleton`, `Alert`, `Separator` | Gunakan `RadioGroup` untuk pilihan Mode (`Simulasi` vs `Latihan`) dengan deskripsi jelas. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `Globe`, `Spark`, `List`, `ShieldCheck`, `ArrowRight`, `WarningTriangle`. |

---

## 3. Functional Requirements

### FR-PLAN-FE-001: Pilihan Bahasa, Level, Mode & Generate Rencana (Status: Implemented)
- **Feature:** F-PLAN-01, F-PLAN-02, F-PLAN-03, F-PLAN-04
- **Memakai API:** `API-PLAN-001` (`POST /api/sessions`), `API-PLAN-002` (`POST /api/sessions/[sessionId]/plan`)
- **Komponen UI Library:** `Card`, `Select`, `RadioGroup`, `Button`, `Badge`, `ProgressBar`, `Skeleton`, `Alert`.
- **State UI (5 State Wajib):**
  - *Empty / Initial:* Pilihan bahasa/level/mode terisi default (dari `JOB.suggestedTargetLang` atau `PROF.defaultTargetLang`).
  - *Loading:* `Skeleton` 6 baris topik + pesan jujur `"Agent sedang menyusun rencana 6 topik..."`.
  - *Error:* `Alert` + tombol `"Susun Ulang Rencana"`.
  - *Disabled:* Tombol susun rencana disabled saat mutasi berjalan.
  - *Success:* Daftar 6 topik dengan persentase bobot (`10%`, `20%`, ..., `tabular-nums`), ringkasan kecocokan CV–lowongan, dan tombol lanjut ke `/briefing/[sessionId]`.
- **Query/Mutation:** `useCreateSession()` (`retry: 0`), `useGeneratePlan(sessionId)` (`retry: 0`, invalidate `queryKeys.session(sessionId)` & `queryKeys.quota(userId)`).
- **Copy key:** `plan.mode.simulation`, `plan.mode.practice`, `plan.topics.title`, `plan.level.disclaimer` (`"Level latihan hanya mengatur gaya pertanyaan, bukan tes CEFR/JLPT resmi."`).
- **Aksesibilitas:** Penjelasan perbedaan Mode Simulasi (umpan balik di akhir) vs Mode Latihan (umpan balik langsung + kerangka jawaban) tertulis jelas di bawah masing-masing opsi.
- **Acceptance:** `AC-PLAN-FE-001` — Pengguna dapat mengganti bahasa/mode dan menyusun rencana 6 topik; tidak ada klaim CEFR/JLPT.

### FR-PLAN-FE-002: Panel Jejak Keputusan Tahap Perencanaan (Status: Implemented)
- **Feature:** F-PLAN-06
- **Memakai API:** `API-PLAN-002` (`decisionTrace`)
- **Komponen UI Library:** `Accordion` (`AccordionItem`, `AccordionHeading`, `AccordionTrigger`, `AccordionIndicator`, `AccordionPanel`, `AccordionBody`), `Chip`, `Badge`.
- **State UI:** Panel dapat dibuka/tutup untuk melihat fakta CV apa yang dipakai, syarat lowongan apa yang diprioritaskan, dan catatan bahasa lama yang diingat agent.
- **Acceptance:** `AC-PLAN-FE-002` — Jejak Keputusan tampil jelas di `/understand/[sessionId]` dan mudah dipahami di layar mobile 360px.

### FR-PLAN-FE-003: Layar Briefing Etiket Budaya & Cek Mic (Status: Implemented)
- **Feature:** F-PLAN-05
- **Memakai API:** `API-PLAN-003` (`GET /api/sessions/[sessionId]/briefing`)
- **Komponen UI Library:** `Card`, `Alert`, `Button`, `Badge`, `Separator`, `Skeleton`.
- **State UI:** Menampilkan kartu etiket budaya sesuai `targetLang` (huruf Jepang wajib memakai `Noto Sans JP` agar terbaca jelas), status cek mikrofon dari `SPCH`, dan CTA **"Mulai Wawancara"** (mengaktifkan `AudioContext` saat diklik) menuju `/room/[sessionId]`.
- **Query/Mutation:** `useBriefing(sessionId)` (`staleTime: 60_000`).
- **Acceptance:** `AC-PLAN-FE-003` — Jika mic ditolak/tidak tersedia, pengguna tetap bisa menekan **"Mulai dalam Mode Teks"**.

---

## 4. Spesifikasi Form & Validasi Client

| Field | Tipe | Pilihan / Aturan | Pesan Error UI |
|---|---|---|---|
| `targetLang` | `enum` | `'en-US' \| 'de-DE' \| 'ja-JP'` | `"Pilih salah satu bahasa target."` |
| `level` | `enum` | `'beginner' \| 'intermediate' \| 'advanced'` | `"Pilih tingkat latihan."` |
| `mode` | `enum` | `'simulation' \| 'practice'` | `"Pilih mode wawancara."` |

---

## 5. Komponen, Hook & Struktur Folder

```text
app/(app)/understand/[sessionId]/page.tsx
app/(app)/briefing/[sessionId]/page.tsx
components/plan/
  SessionConfigForm.tsx     # Bahasa, level, mode
  TopicsPlanList.tsx        # 6 topik + bobot tabular-nums
  MatchSummaryCard.tsx      # Kecocokan CV & lowongan
  DecisionTracePanel.tsx    # Accordion Jejak Keputusan
  CulturalBriefingCard.tsx  # Etiket budaya + contoh kalimat pembuka
hooks/use-plan.ts           # useCreateSession, useGeneratePlan, useBriefing
```

---

## 6. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `NOT_FOUND` | 404 | `"Sesi tidak ditemukan."` + tombol kembali ke `/home`. |
| `SESSION_STATE_INVALID` | 409 | `"Rencana hanya bisa disusun pada sesi baru."` + arahkan ke `/room/[sessionId]`. |
| `QUOTA_EXCEEDED` | 429 | Buka `QuotaExceededModal` dengan tautan ke `/contoh`. |
| `PROVIDER_UNAVAILABLE` | 502 | `"Agent sedang sibuk. Coba lagi sebentar atau buka Sesi Contoh."` |

---

## 7. Verification Notes
`hooks/use-plan.ts` menyediakan data uji kompatibel `SessionPlanDTO` (6 topik dengan bobot `[0.10, 0.20, 0.20, 0.20, 0.15, 0.15]`) dan `BriefingDTO` sesuai `types/plan.ts`.

---

## 8. Edge Cases, Checklist & Open Issues
- **Edge Cases:** Pengguna mengganti bahasa setelah rencana dibuat (hanya diizinkan saat `status === 'draft'`, memicu generate ulang dengan konfirmasi); teks `ja-JP` wajib memakai fallback font `Noto Sans JP`.
- **Checklist Implementasi:**
  - [ ] Tombol di footer Briefing memakai `flex flex-col sm:flex-row flex-wrap gap-2.5` (anti-overlap).
  - [ ] Bobot topik menggunakan `tabular-nums`.
- HeroUI v3 dan `iconoir-react` sudah dipakai pada implementasi saat ini.

---

## 9. Kontrak DTO Bersama (`types/plan.ts`) & Copy Keys

```ts
export interface SessionPlanDTO {
  sessionId: string;
  targetLang: "en-US" | "de-DE" | "ja-JP";
  level: "beginner" | "intermediate" | "advanced";
  mode: "simulation" | "practice";
  matchSummary: {
    level: string;
    matchedSkills: string[];
    gaps: string[];
    note: string;
  };
  topics: Array<{ index: number; title: string; weight: number; focus: string }>;
  decisionTrace: {
    cvFactsUsed: string[];
    jobRequirementsUsed: string[];
    languageNotesApplied: string[];
    rationaleId: string;
  };
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `plan.mode.simulation` | `"Mode Simulasi (Umpan balik di akhir)"` |
| `plan.mode.practice` | `"Mode Latihan (Umpan balik langsung + kerangka jawaban)"` |
| `plan.topics.title` | `"Rencana 6 Topik Wawancara"` |
| `plan.briefing.startCta` | `"Mulai Wawancara"` |

---

## 10. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Form konfigurasi & daftar 6 topik bertumpuk 1 kolom; tombol footer Briefing `flex-col gap-2.5`. |
| **Tablet (`768px`)** | Terpusat `max-w-3xl`; opsi mode 2 kolom (`grid-cols-2`). |
| **Desktop (`1280px+`)** | Di `/understand/[sessionId]`, profil & kecocokan di kiri, konfigurasi & 6 topik di kanan (`lg:grid-cols-12 gap-6`). |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; `queryKeys.session(sessionId)`; seluruh ikon dari `iconoir-react`.
