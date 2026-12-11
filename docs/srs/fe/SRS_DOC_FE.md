# SRS DOC — Frontend
**Modul:** Dokumen (`DOC`) · **Feature PRD:** F-DOC-01—06 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_DOC_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.2, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6 & §7.9

---

## 1. Ringkasan dan Layar

Modul `DOC` menyediakan antarmuka unggah CV (PDF, DOCX, atau teks tempel) dan dokumen pendukung (maksimal 3) di halaman **Setup** (`/setup`, kode layar `H2`), terintegrasi bersama input lowongan (`JOB`).

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Setup Wawancara | H2 | `/setup` | Wajib login + `consentGranted === true` |

**Alur Utama:**
1. Pengguna memilih tab **Unggah Berkas** atau **Tempel Teks** pada panel CV.
2. Client memvalidasi format (`.pdf`, `.docx`, `.txt`) dan ukuran (≤ 4 MB) sebelum mengirim ke `POST /api/documents`.
3. Jika server mengembalikan `422 EXTRACTION_FAILED`, UI otomatis beralih ke tab **Tempel Teks** dengan pesan penjelasan ramah agar pengguna dapat menempel teks CV.
4. Pengguna dapat menambahkan maksimal 3 dokumen pendukung (opsional) dan menghapus dokumen yang salah unggah.

---

## 2. Functional Requirements

### FR-DOC-FE-001: Unggah CV & Validasi Pra-Kirim (Status: Pending)
- **Feature:** F-DOC-01, F-DOC-02, F-DOC-05
- **Memakai API:** `API-DOC-001` (`POST /api/documents`)
- **Komponen UI Library:** `Card`, `Tabs`, `Button`, `Alert`, `ProgressBar`, `Badge`, `Chip`.
- **State:**
  - *Empty:* Dropzone jelas bertuliskan `"Unggah CV (PDF, DOCX, atau TXT, maks. 4 MB)"` + tombol pilih berkas.
  - *Loading/Uploading:* Tampilkan nama berkas, ukuran, `ProgressBar` proses unggah/ekstraksi, dan tombol batal/disabled.
  - *Error:* Ukuran > 4 MB atau format salah ditolak langsung di client dengan `Alert`; error `422 EXTRACTION_FAILED` menampilkan `Alert` + tombol aksi langsung `"Tempel Teks CV"`.
  - *Success:* Tampilkan `Card` ringkasan CV (judul, `charCount` dengan `tabular-nums`, cuplikan teks, badge `"Teks tersimpan (berkas tidak disimpan)"`).
- **Query/Mutation:** `useUploadDocument()` — invalidate `queryKeys.documents(userId)`.
- **Copy key:** `doc.upload.title`, `doc.upload.privacyHint` (`"Hanya teks yang disimpan. Berkas asli langsung dibuang."`).
- **Aksesibilitas:** Dropzone dapat dioperasikan via keyboard (`Enter`/`Space` memicu input file), `aria-live="polite"` untuk status ekstraksi.
- **Acceptance:** `AC-DOC-FE-001` — File > 4 MB ditolak sebelum request; `422` otomatis menawarkan mode tempel teks.

### FR-DOC-FE-002: Fallback Tempel Teks CV (Status: Pending)
- **Feature:** F-DOC-03
- **Memakai API:** `API-DOC-001` (`POST /api/documents`)
- **Komponen UI Library:** `TextArea`, `TextField`, `Label`, `FieldError`, `Button`, `Description`.
- **State:** Counter karakter real-time (`0 / 60.000` dengan `tabular-nums`); tombol simpan disabled jika < 50 atau > 60.000 karakter atau sedang mutasi.
- **Query/Mutation:** `usePasteDocument()` — `retry: 0`, invalidate `queryKeys.documents(userId)`.
- **Acceptance:** `AC-DOC-FE-002` — Teks tempel tersimpan dan langsung dapat dipakai ke tahap ekstraksi profil (`PROF`).

### FR-DOC-FE-003: Dokumen Tambahan & Hapus Dokumen (Status: Pending)
- **Feature:** F-DOC-04, F-DOC-06
- **Memakai API:** `API-DOC-002` (`GET /api/documents`), `API-DOC-003` (`DELETE /api/documents/[id]`)
- **Komponen UI Library:** `Card`, `Button`, `AlertDialog` (konfirmasi hapus), `Badge`, `Skeleton`.
- **State:** Tombol tambah dokumen pendukung disabled dengan keterangan `"Maksimal 3 dokumen tambahan"` saat jumlah mencapai 3. Tombol hapus menggunakan `AlertDialog` atau konfirmasi aman tanpa nested `<button>`.
- **Query/Mutation:** `useDocuments()`, `useDeleteDocument()`.
- **Acceptance:** `AC-DOC-FE-003` — Daftar dokumen ter-update otomatis setelah unggah/hapus; batas 3 dokumen pendukung terlihat jelas.

---

## 3. Komponen, Hook & Struktur Folder

```text
app/(app)/setup/page.tsx
components/doc/
  CvUploadPanel.tsx       # Tabs: Unggah Berkas vs Tempel Teks
  SupportingDocsList.tsx  # Daftar maks. 3 dokumen tambahan + hapus
  DocumentPreviewCard.tsx # Kartu hasil ekstraksi + privacy badge
hooks/use-documents.ts    # useDocuments, useUploadDocument, useDeleteDocument
```

---

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Tampilkan pesan format/panjang teks pada `Alert` atau `FieldError`. |
| `CONSENT_REQUIRED` | 403 | Buka `ConsentModal` dari `AUTH`. |
| `CONFLICT` | 409 | `"Maksimal 3 dokumen tambahan per sesi sudah tercapai."` |
| `PAYLOAD_TOO_LARGE` | 413 | `"Ukuran berkas melebihi 4 MB. Kompres berkas atau tempel teks CV."` |
| `EXTRACTION_FAILED` | 422 | `"Berkas tidak terbaca (kemungkinan hasil scan gambar). Silakan tempel teks CV Anda."` + switch ke tab Tempel Teks. |
| `RATE_LIMITED` | 429 | `"Terlalu sering mengunggah. Tunggu beberapa menit."` |

---

## 5. Fixture Stub (bila BE belum `Done`)
`hooks/use-documents.ts` menyediakan mock `DocumentDTO` (contoh CV SMK / Fresh Grad) sesuai `types/document.ts` saat status `Pending — Stub BE`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Uji layout tab & action bar pada lebar 360px (anti-overlap).
- [ ] Pastikan tidak ada `<button>` di dalam `<button>` pada baris daftar dokumen.
- **`[ISI]` TS-05 & TS-06:** Mengacu konfirmasi final UI kit (HeroUI v3) dan icon library (`iconoir-react`).
