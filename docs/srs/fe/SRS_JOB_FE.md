# SRS JOB — Frontend
**Modul:** Lowongan (`JOB`) · **Feature PRD:** F-JOB-01—05 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_JOB_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.4, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `JOB` menyediakan input lowongan (opsional) di halaman **Setup** (`/setup`, `H2`) dan menampilkan ringkasan hasil analisis + saran bahasa target di **Pahami** (`/understand/[sessionId]`, `H3`). Jika pengguna tidak punya lowongan, tersedia jalur langsung ke **Arah Karier** (`/career`, `CAR`).

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Setup (Panel Lowongan) | H2 | `/setup` | Wajib login + consent |
| Pahami (Ringkasan Lowongan) | H3 | `/understand/[sessionId]` | Wajib login + pemilik sesi |

---

## 2. Functional Requirements

### FR-JOB-FE-001: Input Lowongan (Tempel Teks atau Link) (Status: Pending)
- **Feature:** F-JOB-01, F-JOB-02
- **Memakai API:** `API-JOB-001` (`POST /api/job-postings`)
- **Komponen UI Library:** `Card`, `Tabs` (`Tempel Teks` / `Dari Link`), `TextField`, `TextArea`, `Input`, `Label`, `FieldError`, `Button`, `Alert`, `Link`.
- **State:**
  - *Empty:* Pilihan jelas: masukkan teks/link lowongan **atau** klik `"Belum punya lowongan? Lihat Arah Karier"` menuju `/career`.
  - *Loading:* Tombol `"Analisis Lowongan"` disabled + `Spinner` + teks `"Membaca lowongan..."`.
  - *Error (`422 JOB_FETCH_FAILED`):* Tampilkan `Alert` ramah + tombol langsung pindah ke tab **Tempel Teks**.
  - *Success:* Tampilkan `Card` ringkasan role, perusahaan, daftar persyaratan utama, dan chip saran bahasa target.
- **Query/Mutation:** `useAnalyzeJob()` — `retry: 0`.
- **Copy key:** `job.setup.title`, `job.setup.noJobCta` (`"Belum punya lowongan? Lihat Arah Karier"`).
- **Aksesibilitas:** Counter karakter `0 / 30.000` (`tabular-nums`); label jelas untuk input URL.
- **Acceptance:** `AC-JOB-FE-001` — Gagal fetch URL (`422`) otomatis mengarahkan pengguna ke tab tempel teks tanpa kehilangan state CV.

### FR-JOB-FE-002: Tampilan Hasil Analisis & Saran Bahasa di Pahami (Status: Pending)
- **Feature:** F-JOB-04, F-JOB-05
- **Memakai API:** `API-JOB-002` (`GET /api/job-postings/[jobId]`)
- **Komponen UI Library:** `Card`, `Badge`, `Chip`, `Skeleton`, `Alert`.
- **State:** Menampilkan `Badge` saran bahasa (mis. `"Disarankan: Bahasa Inggris (en-US)"`) yang otomatis mengisi default selector bahasa di `PLAN` (tetap bisa diubah user).
- **Query/Mutation:** `useJobPosting(jobId)` (`enabled: Boolean(jobId)`).
- **Acceptance:** `AC-JOB-FE-002` — Ringkasan persyaratan lowongan tampil rapi di mobile 360px dan desktop 1280px tanpa overflow.

---

## 3. Komponen, Hook & Struktur Folder

```text
components/job/
  JobInputPanel.tsx       # Tabs: Tempel Teks vs Link URL + CTA ke /career
  JobSummaryCard.tsx      # Ringkasan role, requirements, dan saran bahasa
hooks/use-job-posting.ts  # useAnalyzeJob, useJobPosting
```

---

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Tampilkan `FieldError` (URL tidak valid atau teks < 30 / > 30.000 karakter). |
| `JOB_FETCH_FAILED` | 422 | `"Link lowongan tidak dapat dibaca. Silakan salin dan tempel teks lowongannya di sini."` + switch ke tab Tempel Teks. |
| `QUOTA_EXCEEDED` | 429 | Banner kuota habis dengan tautan ke `/contoh`. |
| `EVALUATION_INVALID_OUTPUT` / `PROVIDER_UNAVAILABLE` | 502 | `"Gagal menganalisis lowongan sementara. Silakan coba lagi."` |

---

## 5. Fixture Stub (bila BE belum `Done`)
`hooks/use-job-posting.ts` menyediakan fixture `JobPostingDTO` (`roleTitle: "Frontend Engineering Intern"`, `suggestedTargetLang: "en-US"`) sesuai `types/job.ts`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Pastikan tautan ke `/career` menggunakan `<Button asChild><Link href="/career">...</Link></Button>` (bukan nested `<button>`).
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
