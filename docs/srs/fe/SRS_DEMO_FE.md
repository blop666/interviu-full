# SRS DEMO — Frontend
**Modul:** Demo dan Juri (`DEMO`) · **Feature PRD:** F-DEMO-01—04 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `7cac753`)
**SRS BE terkait:** `docs/srs/be/SRS_DEMO_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.15, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `DEMO` menyediakan halaman **Sesi Contoh** (`/contoh`, publik tanpa login) bagi guru pendamping, calon pengguna, atau juri saat kuota habis / mode darurat `DEMO_ONLY`, serta **Banner Mode Demo** + tombol reset sandbox ketika pengguna login sebagai `DEMO_JUDGE`.

| Layar / Komponen | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Sesi Contoh Statis | — | `/contoh` | Publik (tanpa login) | `max-w-5xl mx-auto` dengan `Tabs` bahasa & tahap |
| Banner Mode Demo | — | Global di `(app)/**` | Hanya tampil bila `user.role === 'DEMO_JUDGE'` | Bar tipis di atas app shell |

### Alur UX Utama
```text
Pengunjung / Juri membuka /contoh (tanpa login)
  → Pilih bahasa contoh: Inggris (en-US) | Jerman (de-DE) | Jepang (ja-JP)
  → Jelajahi 3 tahap nyata secara statis:
      1. Pahami (Profil CV + Rencana 6 Topik + Jejak Keputusan)
      2. Ruang Wawancara (6 Pertanyaan & Jawaban contoh)
      3. Laporan & Review (Skor Isi & Bahasa, Kutipan Terverifikasi, Kartu Pengucapan)
  → CTA: "Mulai Latihan Sendiri" → /register atau /login (Akun Demo Juri)
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Tab Bahasa & Tahap | `ui-libbrary/cult-ui/.../ui/direction-aware-tabs.tsx` & `ui-libbrary/heroui`: `Tabs` | Untuk switch 3 bahasa dan 3 tahap Sesi Contoh (`DirectionAwareTabs` atau compound `<Tabs><Tabs.ListContainer><Tabs.List><Tabs.Tab>...<Tabs.Panel />`). |
| Kartu & Dialog Reset | `ui-libbrary/heroui`: `Card`, `Badge`, `Chip`, `Alert`, `Button`, `AlertDialog`, `Link`, `Skeleton` | Gunakan compound `<AlertDialog><AlertDialog.Backdrop><AlertDialog.Container><AlertDialog.Dialog>...` HeroUI v3 untuk konfirmasi reset sandbox juri. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `Play`, `Refresh`, `ShieldCheck`, `Spark`, `ArrowRight`. |

---

## 3. Functional Requirements

### FR-DEMO-FE-001: Halaman Sesi Contoh Interaktif Statis (`/contoh`) (Status: Implemented)
- **Feature:** F-DEMO-01
- **Memakai API:** `API-DEMO-001` (`GET /api/demo/sample`) atau Server Component langsung membaca `lib/demo/sample-sessions.ts`
- **Komponen UI Library:** `Tabs`, `Card`, `Badge`, `Chip`, `Alert`, `Button`, `Link`, plus `direction-aware-tabs`.
- **State UI (5 State Wajib):**
  - *Loading:* `Skeleton` panel contoh bila fetch via query.
  - *Empty:* Tidak berlaku karena data statis terkurasi selalu tersedia untuk 3 bahasa.
  - *Error:* `Alert` fallback ke fixture lokal bila endpoint gagal.
  - *Banner Info (Jujur):* Menjelaskan bahwa ini adalah **Sesi Contoh Statis** tanpa panggilan AI maupun penyimpanan data, disertai CTA `"Mulai Latihan Sendiri"` (`/register`).
  - *Success:* Menampilkan seluruh alur nyata InterviU (profil, rencana 6 topik, Jejak Keputusan, 6 pasang tanya-jawab, koreksi terverifikasi, kartu pengucapan) untuk `en-US`, `de-DE`, dan `ja-JP`.
- **Query/Mutation:** `useSampleSession(lang)` (`staleTime: Infinity`).
- **Aksesibilitas:** Teks Jepang (`ja-JP`) memakai `Noto Sans JP`; status prosody `not_available` untuk `de-DE` & `ja-JP` ditampilkan jujur.
- **Acceptance:** `AC-DEMO-FE-001` — Halaman `/contoh` dapat dibuka tanpa login dalam < 1 detik dan menampilkan contoh 3 bahasa.

### FR-DEMO-FE-002: Penanda Mode Demo & Tombol Reset Sandbox (Status: Implemented)
- **Feature:** F-DEMO-02, F-DEMO-03, F-DEMO-04
- **Memakai API:** `API-DEMO-002` (`POST /api/demo/reset`)
- **Komponen UI Library:** `Alert` / `Surface` banner tipis, `Badge`, `Button`, `AlertDialog` (konfirmasi reset).
- **State UI:** Menampilkan badge `"Mode Demo Juri (Sandbox)"` + tombol `"Reset Data Demo"` (disabled + `Spinner` saat proses, invalidate seluruh cache query user setelah reset sukses lalu arahkan ke `/home`).
- **Query/Mutation:** `useResetDemo()` (`retry: 0`, `queryClient.invalidateQueries()`).
- **Acceptance:** `AC-DEMO-FE-002` — Banner hanya muncul untuk `DEMO_JUDGE`; reset mengembalikan kondisi sandbox awal dengan bersih.

---

## 4. Komponen, Hook & Struktur Folder

```text
app/(public)/contoh/page.tsx
components/demo/
  SampleSessionViewer.tsx  # Viewer 3 bahasa: Pahami, Ruang, Laporan
  DemoJudgeBanner.tsx      # Banner + AlertDialog Reset Sandbox untuk DEMO_JUDGE
hooks/use-demo.ts          # useSampleSession, useResetDemo
```

---

## 5. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Fallback ke bahasa default `en-US`. |
| `FORBIDDEN` | 403 | `"Hanya akun demo juri yang dapat mereset sandbox."` |
| `RATE_LIMITED` | 429 | `"Reset sandbox baru saja dilakukan. Tunggu beberapa menit sebelum mencoba lagi."` |

---

## 6. Verification Notes
Halaman `/contoh` dapat merender langsung dari `lib/demo/sample-sessions.ts` tanpa bergantung pada DB atau LLM.

---

## 7. Edge Cases, Checklist & Open Issues
- **Edge Cases:** Pengunjung membuka `/contoh?lang=ja-JP` langsung memuat tab Jepang; banner demo tidak menumpuk dengan header mobile 360px.
- **Checklist Implementasi:**
  - [ ] Teks contoh Jepang di `/contoh` memakai `Noto Sans JP`.
  - [ ] `DemoJudgeBanner` responsif di 360px & 1280px tanpa button overlap.
  - [ ] Seluruh ikon berasal dari `iconoir-react`.
- HeroUI v3 dan `iconoir-react` sudah dipakai pada implementasi saat ini.

---

## 8. Kontrak DTO Bersama (`types/demo.ts`) & Copy Keys

```ts
export interface SampleSessionDTO {
  isStaticSample: true;
  targetLang: "en-US" | "de-DE" | "ja-JP";
  profile: { headline: string; summary: string; skills: string[] };
  jobPosting: { roleTitle: string; companyName: string; requirements: string[] };
  plan: {
    topics: Array<{ index: number; title: string; weight: number; focus: string }>;
    decisionTrace: { cvFactsUsed: string[]; jobRequirementsUsed: string[]; rationaleId: string };
  };
  report: {
    contentScore: number;
    languageScore: number;
    summaryId: string;
    topPriorities: string[];
    turnsReview: Array<{
      turnNumber: number;
      questionText: string;
      answerText: string;
      contentFeedbackId: string;
      corrections: Array<{ originalQuote: string; suggestedFix: string; explanationId: string }>;
    }>;
  };
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `demo.sample.banner` | `"Ini adalah Sesi Contoh Statis tanpa panggilan AI dan tanpa perlu login."` |
| `demo.sample.cta` | `"Mulai Latihan Sendiri"` |
| `demo.judge.badge` | `"Mode Demo Juri (Sandbox)"` |
| `demo.judge.resetCta` | `"Reset Data Demo"` |

---

## 9. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Tab bahasa & tahap scrollable horizontal tanpa terpotong; `DemoJudgeBanner` menumpuk vertikal rapi (`flex-col gap-2`). |
| **Tablet (`768px`)** | Tab sejajar 1 baris; kartu ringkasan skor 2 kolom (`grid-cols-2`). |
| **Desktop (`1280px+`)** | Kontainer `max-w-5xl mx-auto` dengan sidebar/tab navigasi tahap yang lega. |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; tidak ada import komponen di luar `ui-libbrary/`; seluruh ikon dari `iconoir-react`.

---

## 10. Checklist Implementasi & Acceptance Criteria Lengkap
- `AC-DEMO-FE-003`: Saat flag `DEMO_ONLY=true`, seluruh halaman app mengarahkan pengguna dengan jujur ke `/contoh` tanpa error crash.
- [ ] Uji halaman `/contoh` dalam mode incognito (tanpa cookie login) dan pastikan 0 request ke `/api/sessions` atau LLM.
- [ ] Uji tombol Reset Data Demo dengan akun `DEMO_JUDGE` dan pastikan cache React Query ter-invalidate bersih.
- [ ] Uji `npx tsc --noEmit`, `npm run lint`, dan `npm run build` setelah implementasi modul `DEMO`.
