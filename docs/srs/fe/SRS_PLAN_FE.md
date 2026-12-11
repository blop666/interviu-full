# SRS PLAN — Frontend
**Modul:** Rencana dan Briefing (`PLAN`) · **Feature PRD:** F-PLAN-01—06 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_PLAN_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.5, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `PLAN` mencakup dua layar berurutan:
1. **Pahami** (`/understand/[sessionId]`, `H3`): Konfigurasi bahasa target (`en-US`, `de-DE`, `ja-JP`), level, mode (`Simulasi` vs `Latihan`), tampilan kecocokan CV–lowongan, susunan 6 topik berbobot, dan panel **Jejak Keputusan**.
2. **Briefing** (`/briefing/[sessionId]`, `H4`): Etiket budaya bahasa target + pengecekan mikrofon (`SPCH`) dengan tombol **"Mulai Wawancara"** (mode suara atau teks).

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Pahami | H3 | `/understand/[sessionId]` | Wajib login + pemilik sesi |
| Briefing | H4 | `/briefing/[sessionId]` | Wajib login + pemilik sesi + rencana sudah terbentuk |

---

## 2. Functional Requirements

### FR-PLAN-FE-001: Pilihan Bahasa, Level, Mode & Generate Rencana (Status: Pending)
- **Feature:** F-PLAN-01, F-PLAN-02, F-PLAN-03, F-PLAN-04
- **Memakai API:** `API-PLAN-001` (`POST /api/sessions`), `API-PLAN-002` (`POST /api/sessions/[sessionId]/plan`)
- **Komponen UI Library:** `Card`, `Select` / `RadioGroup`, `Button`, `Badge`, `ProgressBar` (visualisasi bobot topik), `Skeleton`, `Alert`.
- **State:**
  - *Loading:* `Skeleton` 6 baris topik + pesan `"Agent sedang menyusun rencana 6 topik..."`.
  - *Error:* `Alert` + tombol `"Susun Ulang Rencana"`.
  - *Success:* Daftar 6 topik dengan persentase bobot (`tabular-nums`), ringkasan kecocokan CV–lowongan, dan tombol lanjut ke `/briefing/[sessionId]`.
- **Query/Mutation:** `useCreateSession()`, `useGeneratePlan(sessionId)` — invalidate `queryKeys.session(sessionId)` & `queryKeys.quota(userId)`.
- **Copy key:** `plan.mode.simulation`, `plan.mode.practice`, `plan.topics.title`.
- **Aksesibilitas:** Penjelasan perbedaan Mode Simulasi (umpan balik di akhir) vs Mode Latihan (umpan balik langsung + kerangka jawaban) tertulis jelas di bawah opsi.
- **Acceptance:** `AC-PLAN-FE-001` — Pengguna dapat mengganti bahasa/mode dan menyusun rencana 6 topik; tidak ada klaim CEFR/JLPT.

### FR-PLAN-FE-002: Panel Jejak Keputusan Tahap Perencanaan (Status: Pending)
- **Feature:** F-PLAN-06
- **Memakai API:** `API-PLAN-002` (`decisionTrace`)
- **Komponen UI Library:** `Accordion` / `Disclosure`, `Chip`, `Badge`.
- **State:** Panel dapat dibuka/tutup untuk melihat fakta CV apa yang dipakai, syarat lowongan apa yang diprioritaskan, dan catatan bahasa lama yang diingat agent.
- **Acceptance:** `AC-PLAN-FE-002` — Jejak Keputusan tampil jelas di `/understand/[sessionId]` dan mudah dipahami di layar mobile 360px.

### FR-PLAN-FE-003: Layar Briefing Etiket Budaya & Cek Mic (Status: Pending)
- **Feature:** F-PLAN-05
- **Memakai API:** `API-PLAN-003` (`GET /api/sessions/[sessionId]/briefing`)
- **Komponen UI Library:** `Card`, `Alert`, `Button`, `Badge`, `Separator`.
- **State:** Menampilkan kartu etiket budaya sesuai `targetLang` (termasuk huruf Jepang terbaca jelas dengan `Noto Sans JP` jika `ja-JP`), status cek mikrofon dari `SPCH`, dan CTA **"Mulai Wawancara"** (mengaktifkan `AudioContext` saat diklik) menuju `/room/[sessionId]`.
- **Query/Mutation:** `useBriefing(sessionId)`.
- **Acceptance:** `AC-PLAN-FE-003` — Jika mic ditolak/tidak tersedia, pengguna tetap bisa menekan **"Mulai dalam Mode Teks"**.

---

## 3. Komponen, Hook & Struktur Folder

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

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `NOT_FOUND` | 404 | `"Sesi tidak ditemukan."` + tombol kembali ke `/home`. |
| `SESSION_STATE_INVALID` | 409 | `"Rencana hanya bisa disusun pada sesi baru."` + arahkan ke `/room/[sessionId]`. |
| `QUOTA_EXCEEDED` | 429 | Tawarkan `/contoh` (Sesi Contoh statis). |
| `PROVIDER_UNAVAILABLE` | 502 | `"Agent sedang sibuk. Coba lagi sebentar atau buka Sesi Contoh."` |

---

## 5. Fixture Stub (bila BE belum `Done`)
`hooks/use-plan.ts` menyediakan fixture `SessionPlanDTO` (6 topik dengan bobot `0.10..0.15`) dan `BriefingDTO` sesuai `types/plan.ts`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Pastikan font `Noto Sans JP` termuat untuk `openingPhraseExample` berbahasa Jepang.
- [ ] Pastikan tombol di footer Briefing memakai `flex flex-wrap gap-2.5` (anti-overlap).
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
