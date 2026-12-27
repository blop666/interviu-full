# SRS JOB — Frontend
**Modul:** Lowongan (`JOB`) · **Feature PRD:** F-JOB-01—05 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `7cac753`)
**SRS BE terkait:** `docs/srs/be/SRS_JOB_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.4, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `JOB` menyediakan input lowongan (opsional) di halaman **Setup** (`/setup`, `H2`) dan menampilkan ringkasan hasil analisis + saran bahasa target di **Pahami** (`/understand/[sessionId]`, `H3`). Jika pengguna tidak memiliki lowongan, tersedia jalur langsung menuju **Arah Karier** (`/career`, `CAR`).

| Layar | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Setup (Panel Lowongan) | H2 | `/setup` | Wajib login + consent | Panel sekunder di `/setup` |
| Pahami (Ringkasan Lowongan) | H3 | `/understand/[sessionId]` | Wajib login + pemilik sesi | Kartu ringkasan di `/understand/[sessionId]` |

### Alur UX Utama
```text
Pengguna di /setup (setelah atau paralel dengan unggah CV)
  ├─ Pilih "Punya Lowongan": tab Tempel Teks vs Dari Link URL
  │     ├─ Klik "Analisis Lowongan" → POST /api/job-postings
  │     │     ├─ Sukses → tampilkan JobSummaryCard + saran bahasa target
  │     │     └─ 422 JOB_FETCH_FAILED → tampilkan Alert + otomatis switch ke tab Tempel Teks
  └─ Pilih "Belum punya lowongan? Lihat Arah Karier" → navigasi ke /career
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Panel Input & Tabs | `ui-libbrary/heroui`: `Card`, `Tabs`, `TextField`, `TextArea`, `Input`, `Label`, `FieldError`, `Button`, `Alert`, `Badge`, `Chip`, `Skeleton`, `Spinner`, `Link` | Gunakan compound `<Tabs><Tabs.ListContainer><Tabs.List><Tabs.Tab>...<Tabs.Panel />` HeroUI v3 dan `Button` + `Link` (`asChild` / styling link) untuk CTA ke `/career`. |
| Kartu Ringkasan Lowongan | `ui-libbrary/cult-ui/.../ui/minimal-card.tsx` (atau `Card` HeroUI) | Tampilkan daftar persyaratan dengan jarak lega, tanpa warna hardcoded. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `Suitcase`, `Link as LinkIcon`, `PasteClipboard`, `Compass`, `Check`. |

---

## 3. Functional Requirements

### FR-JOB-FE-001: Input Lowongan (Tempel Teks atau Link) (Status: Implemented)
- **Feature:** F-JOB-01, F-JOB-02
- **Memakai API:** `API-JOB-001` (`POST /api/job-postings`)
- **Komponen UI Library:** `Card`, `Tabs`, `TextField`, `TextArea`, `Input`, `Label`, `FieldError`, `Button`, `Alert`, `Spinner`, `Link`.
- **State UI (5 State Wajib):**
  - *Empty:* Pilihan jelas: masukkan teks/link lowongan **atau** klik `"Belum punya lowongan? Lihat Arah Karier"` menuju `/career`.
  - *Loading:* Tombol `"Analisis Lowongan"` disabled + `Spinner` + teks `"Membaca lowongan..."`.
  - *Error (`422 JOB_FETCH_FAILED`):* Tampilkan `Alert` ramah + tombol langsung pindah ke tab **Tempel Teks** tanpa menghapus CV yang sudah diunggah.
  - *Disabled:* Tombol analisis disabled saat input kosong/tidak valid atau sedang mutasi.
  - *Success:* Tampilkan `JobSummaryCard` (role, perusahaan, persyaratan utama, dan chip saran bahasa target).
- **Query/Mutation:** `useAnalyzeJob()` (`retry: 0`).
- **Copy key:** `job.setup.title`, `job.setup.noJobCta` (`"Belum punya lowongan? Lihat Arah Karier"`), `job.setup.urlHint` (`"Pastikan link lowongan bersifat publik dan tidak memerlukan login."`).
- **Aksesibilitas:** Counter karakter `0 / 30.000` (`tabular-nums`); label jelas untuk input URL; `aria-live="polite"` saat analisis selesai.
- **Acceptance:** `AC-JOB-FE-001` — Gagal fetch URL (`422`) otomatis mengarahkan pengguna ke tab tempel teks tanpa kehilangan state CV.

### FR-JOB-FE-002: Tampilan Hasil Analisis & Saran Bahasa di Pahami (Status: Implemented)
- **Feature:** F-JOB-04, F-JOB-05
- **Memakai API:** `API-JOB-002` (`GET /api/job-postings/[jobId]`)
- **Komponen UI Library:** `Card`, `Badge`, `Chip`, `Skeleton`, `Alert`.
- **State UI:** Menampilkan `Badge` saran bahasa (mis. `"Disarankan: Bahasa Inggris (en-US)"`) yang otomatis mengisi default selector bahasa di `PLAN` (tetap bisa diubah pengguna).
- **Query/Mutation:** `useJobPosting(jobId)` (`enabled: Boolean(jobId)`, `staleTime: 5 * 60_000`).
- **Acceptance:** `AC-JOB-FE-002` — Ringkasan persyaratan lowongan tampil rapi di mobile 360px dan desktop 1280px tanpa overflow (`break-words`).

---

## 4. Spesifikasi Form & Validasi Client

| Field | Tipe | Aturan Validasi Client | Pesan Error UI |
|---|---|---|---|
| `url` (Tab Link) | `url` | Valid URL `http://` atau `https://`, maks 2.048 karakter | `"Masukkan URL lowongan yang valid (diawali https://)."` |
| `rawText` (Tab Teks) | `string` | Trim `30 <= length <= 30.000` karakter | `"Teks lowongan minimal 30 dan maksimal 30.000 karakter."` |

---

## 5. Komponen, Hook & Struktur Folder

```text
components/job/
  JobInputPanel.tsx       # Tabs: Tempel Teks vs Link URL + CTA ke /career
  JobSummaryCard.tsx      # Ringkasan role, requirements, dan saran bahasa
hooks/use-job-posting.ts  # useAnalyzeJob, useJobPosting
```

---

## 6. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Tampilkan `FieldError` (URL tidak valid atau teks < 30 / > 30.000 karakter). |
| `JOB_FETCH_FAILED` | 422 | `"Link lowongan tidak dapat dibaca atau diblokir. Silakan salin dan tempel teks lowongannya di sini."` + switch ke tab Tempel Teks. |
| `QUOTA_EXCEEDED` | 429 | Buka `QuotaExceededModal` dengan tautan ke `/contoh`. |
| `EVALUATION_INVALID_OUTPUT` / `PROVIDER_UNAVAILABLE` | 502 | `"Gagal menganalisis lowongan sementara. Silakan coba lagi."` |

---

## 7. Verification Notes
`hooks/use-job-posting.ts` menyediakan data uji kompatibel `JobPostingDTO` (`roleTitle: "Frontend Engineering Intern"`, `suggestedTargetLang: "en-US"`) sesuai `types/job.ts`.

---

## 8. Edge Cases, Checklist & Open Issues
- **Edge Cases:** URL sangat panjang (dipotong rapi dengan `break-all` di kartu ringkasan), lowongan berbahasa Indonesia (`detectedLanguage: "id"` → tidak memaksa bahasa target tertentu).
- **Checklist Implementasi:**
  - [ ] Tautan ke `/career` tidak membungkus `<button>` di dalam `<Link>`.
  - [ ] Layout tab dan tombol aksi bebas overlap di layar 360px.
- HeroUI v3 dan `iconoir-react` sudah dipakai pada implementasi saat ini.

---

## 9. Kontrak DTO Bersama (`types/job.ts`) & Copy Keys

```ts
export interface CreateJobPostingRequest {
  url?: string | null;
  rawText?: string | null;
}

export interface JobPostingDTO {
  id: string;
  sourceType: "paste" | "url";
  sourceUrl: string | null;
  roleTitle: string;
  companyName: string | null;
  detectedLanguage: "en" | "de" | "ja" | "id" | "other";
  suggestedTargetLang: "en-US" | "de-DE" | "ja-JP" | null;
  requirements: string[];
  niceToHave: string[];
  status: "pending" | "fetched" | "failed";
  createdAt: string;
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `job.setup.title` | `"Target Lowongan (Opsional)"` |
| `job.setup.noJobCta` | `"Belum punya lowongan? Lihat Arah Karier"` |
| `job.setup.analyzeCta` | `"Analisis Lowongan"` |
| `job.summary.suggestedLang` | `"Bahasa target disarankan"` |

---

## 10. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Panel CV (`DOC`) dan panel Lowongan (`JOB`) bertumpuk vertikal; tombol tab lebar penuh. |
| **Tablet (`768px`)** | Panel terpusat `max-w-3xl mx-auto` dengan tab sejajar. |
| **Desktop (`1280px+`)** | Layout 2 kolom seimbang di `/setup` (`lg:grid-cols-2 gap-6`) untuk CV di kiri dan Lowongan di kanan. |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; `queryKeys` sesuai `00_TECH_STACK.md`; seluruh ikon dari `iconoir-react`.
