# SRS DOC — Frontend
**Modul:** Dokumen (`DOC`) · **Feature PRD:** F-DOC-01—06 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `7cac753`)
**SRS BE terkait:** `docs/srs/be/SRS_DOC_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.2, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6 & §7.9

---

## 1. Ringkasan dan Layar

Modul `DOC` menyediakan antarmuka unggah CV (PDF, DOCX, TXT, atau teks tempel) serta dokumen pendukung opsional (maksimal 3 per sesi) di halaman **Setup** (`/setup`, kode layar `H2`), terintegrasi bersama input lowongan (`JOB`).

| Layar | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Setup Wawancara | H2 | `/setup` | Wajib login + `consentGranted === true` | 2-step / 2-panel terpusat `max-w-4xl` |

### Alur UX Utama
```text
Pengguna buka /setup
  ├─ Pilih tab "Unggah Berkas" (default) atau "Tempel Teks"
  ├─ Validasi client: ekstensi (.pdf/.docx/.txt) & ukuran (≤ 4 MB)
  ├─ POST /api/documents (ProgressBar aktif)
  │     ├─ Sukses → tampilkan DocumentPreviewCard + badge "Hanya teks disimpan"
  │     └─ 422 EXTRACTION_FAILED → tampilkan Alert ramah + otomatis pindah ke tab "Tempel Teks"
  └─ Opsional: tambah maks 3 dokumen pendukung (portofolio/silabus/sertifikat teks)
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Dropzone Unggah Berkas | `ui-libbrary/cult-ui/.../ui/halo-dropzone.tsx` | Adaptasi drag-and-drop zone dengan token `DESIGN.md`; ganti import `lucide-react` → `iconoir-react` dan pakai `motion` bila animasi aktif. |
| Ikon Tipe Berkas | `ui-libbrary/cult-ui/.../ui/file-icons.tsx` | Pakai untuk badge visual `.pdf`, `.docx`, `.txt`; ganti `lucide-react` → `iconoir-react` & bersihkan warna hardcoded demo. |
| Tabs, Card & Form | `ui-libbrary/heroui`: `Card`, `Tabs`, `TextField`, `TextArea`, `Label`, `Description`, `FieldError`, `Button`, `Alert`, `AlertDialog`, `ProgressBar`, `Badge`, `Chip`, `Skeleton` | Gunakan compound `<Tabs><Tabs.ListContainer><Tabs.List><Tabs.Tab>...<Tabs.Panel />` dan `<AlertDialog><AlertDialog.Backdrop><AlertDialog.Container><AlertDialog.Dialog>...` HeroUI v3. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `Upload`, `Page`, `Trash`, `CheckCircle`, `WarningTriangle`. |

---

## 3. Functional Requirements

### FR-DOC-FE-001: Unggah CV & Validasi Pra-Kirim (Status: Implemented)
- **Feature:** F-DOC-01, F-DOC-02, F-DOC-05
- **Memakai API:** `API-DOC-001` (`POST /api/documents`)
- **Komponen UI Library:** `Card`, `Tabs`, `Button`, `Alert`, `ProgressBar`, `Badge`, `Chip`, plus adaptasi `halo-dropzone` & `file-icons`.
- **State UI (5 State Wajib):**
  - *Empty:* Dropzone jelas bertuliskan `"Seret atau pilih CV Anda (PDF, DOCX, atau TXT, maks. 4 MB)"` + tombol `"Pilih Berkas"`.
  - *Loading/Uploading:* Tampilkan nama berkas, ukuran (`tabular-nums`), `ProgressBar` proses unggah/ekstraksi, dan tombol disabled.
  - *Error:* Ukuran > 4 MB atau format salah ditolak langsung di client dengan `Alert`; error `422 EXTRACTION_FAILED` menampilkan `Alert` + aksi langsung pindah ke tab `"Tempel Teks"`.
  - *Disabled:* Input file terkunci selama mutasi berjalan.
  - *Success:* Tampilkan `DocumentPreviewCard` (judul, `charCount` dengan `tabular-nums`, cuplikan teks 3 baris, badge `"Teks tersimpan · berkas asli dibuang"`).
- **Query/Mutation:** `useUploadDocument()` (`retry: 0`, invalidate `queryKeys.documents(userId)`).
- **Copy key:** `doc.upload.title`, `doc.upload.privacyHint`, `doc.upload.retryPasteCta`.
- **Aksesibilitas:** Dropzone dapat dioperasikan via keyboard (`Enter`/`Space` memicu file picker), `aria-live="polite"` mengumumkan status ekstraksi selesai/gagal.
- **Acceptance:** `AC-DOC-FE-001` — File > 4 MB ditolak sebelum request; `422` otomatis menawarkan mode tempel teks.

### FR-DOC-FE-002: Fallback Tempel Teks CV (Status: Implemented)
- **Feature:** F-DOC-03
- **Memakai API:** `API-DOC-001` (`POST /api/documents`)
- **Komponen UI Library:** `TextArea`, `TextField`, `Label`, `FieldError`, `Button`, `Description`.
- **State UI:** Counter karakter real-time (`0 / 60.000` dengan `tabular-nums`); tombol simpan disabled jika `< 50` atau `> 60.000` karakter atau saat mutasi berjalan.
- **Query/Mutation:** `usePasteDocument()` (`retry: 0`, invalidate `queryKeys.documents(userId)`).
- **Acceptance:** `AC-DOC-FE-002` — Teks tempel tersimpan dan langsung dapat dipakai ke tahap ekstraksi profil (`PROF`).

### FR-DOC-FE-003: Dokumen Tambahan (Maks. 3) & Hapus Dokumen (Status: Implemented)
- **Feature:** F-DOC-04, F-DOC-06
- **Memakai API:** `API-DOC-002` (`GET /api/documents`), `API-DOC-003` (`DELETE /api/documents/[id]`)
- **Komponen UI Library:** `Card`, `Button`, `AlertDialog` (konfirmasi hapus), `Badge`, `Skeleton`.
- **State UI:** Tombol tambah dokumen pendukung disabled dengan helper `"Maksimal 3 dokumen tambahan tercapai"` saat jumlah mencapai 3. Tombol hapus berada sebagai sibling (bukan nested `<button>`) dan memicu `AlertDialog`.
- **Query/Mutation:** `useDocuments()` (`staleTime: 60_000`), `useDeleteDocument()`.
- **Acceptance:** `AC-DOC-FE-003` — Daftar dokumen ter-update otomatis setelah unggah/hapus; batas 3 dokumen pendukung terlihat jelas.

---

## 4. Spesifikasi Form & Validasi Client

| Field | Tipe | Aturan Validasi Client | Pesan Error UI |
|---|---|---|---|
| `file` | `File` | Ekstensi `.pdf`, `.docx`, `.txt`; ukuran `<= 4 MB` | `"Format harus PDF/DOCX/TXT dan ukuran maksimal 4 MB."` |
| `rawText` | `string` | Trim `50 <= length <= 60.000` karakter | `"Teks CV minimal 50 karakter dan maksimal 60.000 karakter."` |
| `title` | `string` | Opsional, maks 120 karakter | `"Judul maksimal 120 karakter."` |

---

## 5. Komponen, Hook & Struktur Folder

```text
app/(app)/setup/page.tsx
components/doc/
  CvUploadPanel.tsx       # Tabs Unggah Berkas (halo-dropzone) vs Tempel Teks
  SupportingDocsList.tsx  # Daftar maks. 3 dokumen tambahan + AlertDialog hapus
  DocumentPreviewCard.tsx # Kartu hasil ekstraksi + file-icons + privacy badge
hooks/use-documents.ts    # useDocuments, useUploadDocument, usePasteDocument, useDeleteDocument
```

---

## 6. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Tampilkan pesan format/panjang teks pada `Alert` atau `FieldError`. |
| `CONSENT_REQUIRED` | 403 | Buka `ConsentModal` dari `AUTH`. |
| `CONFLICT` | 409 | `"Maksimal 3 dokumen tambahan per sesi sudah tercapai."` |
| `PAYLOAD_TOO_LARGE` | 413 | `"Ukuran berkas melebihi 4 MB. Kompres berkas atau tempel teks CV."` |
| `EXTRACTION_FAILED` | 422 | `"Berkas tidak terbaca (kemungkinan hasil scan gambar). Silakan tempel teks CV Anda."` + switch ke tab Tempel Teks. |
| `RATE_LIMITED` | 429 | `"Terlalu sering mengunggah. Tunggu beberapa menit."` |

---

## 7. Verification Notes
`hooks/use-documents.ts` menyediakan data uji kompatibel `DocumentDTO` (contoh CV siswi SMK RPL) sesuai `types/document.ts` pada baseline sebelum wiring live.

---

## 8. Edge Cases, Checklist & Open Issues
- **Edge Cases:** File PDF kosong/scan gambar (`422`), file berekstensi `.pdf` palsu (`400`), pengguna membatalkan file picker, teks > 60.000 karakter saat paste.
- **Checklist Implementasi:**
  - [ ] Uji layout tab & action bar pada lebar 360px dan 1280px (anti-overlap).
  - [ ] Tidak ada `<button>` di dalam `<button>` pada baris daftar dokumen.
  - [ ] Seluruh ikon berasal dari `iconoir-react`.
- HeroUI v3 dan `iconoir-react` sudah dipakai pada implementasi saat ini.

---

## 9. Kontrak DTO Bersama (`types/document.ts`) & Copy Keys

```ts
export interface DocumentDTO {
  id: string;
  kind: "cv" | "supporting";
  title: string;
  sourceType: "pdf" | "docx" | "txt" | "paste";
  charCount: number;
  previewText: string;
  status: "extracted" | "failed";
  createdAt: string;
}

export interface CreateDocumentPasteRequest {
  kind: "cv" | "supporting";
  title?: string;
  rawText: string;
  sessionId?: string;
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `doc.upload.title` | `"Unggah CV Anda"` |
| `doc.upload.privacyHint` | `"Hanya teks yang disimpan. Berkas asli langsung dibuang setelah diekstrak."` |
| `doc.upload.retryPasteCta` | `"Tempel Teks CV Secara Manual"` |
| `doc.supporting.limitReached` | `"Maksimal 3 dokumen tambahan per sesi tercapai."` |

---

## 10. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Dropzone padat namun nyaman (`min-h-[140px] p-4`); baris dokumen pendukung memakai `min-w-0 flex-1 truncate` agar tombol hapus tidak tergencet. |
| **Tablet (`768px`)** | Panel terpusat `max-w-3xl mx-auto`. |
| **Desktop (`1280px+`)** | Kolom kiri di `/setup` (`lg:grid-cols-2 gap-6`), berdampingan dengan `JobInputPanel`. |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; `queryKeys.documents(userId)`; seluruh ikon dari `iconoir-react`.
