# SRS PROF — Frontend
**Modul:** Profil dan Memori (`PROF`) · **Feature PRD:** F-PROF-01—06 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_PROF_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.3, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6 & §7.9

---

## 1. Ringkasan dan Layar

Modul `PROF` menampilkan hasil ekstraksi profil dari CV agar pengguna dapat memeriksa, mengedit, dan mengonfirmasinya di layar **Pahami** (`/understand/[sessionId]`, kode layar `H3`), serta mengelola **Catatan Bahasa Pribadi** di Beranda/Pengaturan (`H9`, `H14`).

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Pahami (Review Profil) | H3 | `/understand/[sessionId]` | Wajib login + pemilik sesi |
| Kelola Memori Bahasa | H14 / H9 | `/settings` (tab Memori) & `/home` | Wajib login |

**Alur Utama:**
1. Setelah CV diunggah, sistem memicu `POST /api/profile/extract` (menampilkan status `"AI sedang membaca CV Anda..."` + maskot `thinking` bila tersedia).
2. Pengguna meninjau `headline`, `summary`, daftar `skills`, `experiences`, dan `education`, mengedit bila ada yang kurang tepat, lalu menekan **"Konfirmasi Profil"**.
3. Di halaman Pengaturan/Beranda, pengguna dapat melihat, mengedit, menonaktifkan, atau menghapus Catatan Bahasa Pribadi.

---

## 2. Functional Requirements

### FR-PROF-FE-001: Tampilan & Edit Profil Hasil Ekstraksi (Status: Pending)
- **Feature:** F-PROF-01, F-PROF-02
- **Memakai API:** `API-PROF-001` (`POST /api/profile/extract`), `API-PROF-002` (`GET /api/profile`), `API-PROF-003` (`PATCH /api/profile`)
- **Komponen UI Library:** `Card`, `Form`, `TextField`, `TextArea`, `Label`, `Input`, `TagGroup` / `Chip` (untuk daftar keahlian), `Button`, `Skeleton`, `Alert`, `Badge`.
- **State:**
  - *Loading:* `Skeleton` berbentuk kartu profil saat ekstraksi berlangsung (jujur menyatakan proses ekstraksi sedang berjalan).
  - *Empty:* Jika belum ada CV/profil, arahkan dengan CTA `"Unggah CV di Setup"`.
  - *Error:* Bila ekstraksi gagal (`502`), tampilkan `Alert` ramah + tombol `"Coba Ekstrak Ulang"` atau `"Isi Profil Manual"`.
  - *Success:* Form edit terisi data profil; badge `"Belum dikonfirmasi"` berubah menjadi `"Terkonfirmasi"` setelah `PATCH /api/profile`.
- **Query/Mutation:** `useProfile()` (`staleTime: 5 * 60_000`), `useExtractProfile()`, `useUpdateProfile()` (invalidate `queryKeys.profile(userId)`).
- **Copy key:** `prof.understand.title`, `prof.understand.confirmCta` (`"Konfirmasi Profil"`).
- **Aksesibilitas:** Setiap field memiliki `Label` dan `FieldError`; chip skill memiliki tombol hapus dengan `aria-label="Hapus keahlian <nama>"` (bukan nested button).
- **Acceptance:** `AC-PROF-FE-001` — Pengguna dapat menambah/menghapus skill, mengedit pengalaman, dan menyimpan konfirmasi tanpa double-submit.

### FR-PROF-FE-002: Manajemen Catatan Bahasa Pribadi (Status: Pending)
- **Feature:** F-PROF-03, F-PROF-05
- **Memakai API:** `API-PROF-004` (`GET /api/language-notes`), `API-PROF-005` (`PATCH` & `DELETE /api/language-notes/[noteId]`)
- **Komponen UI Library:** `Card`, `Tabs` (filter `Semua`, `Inggris`, `Jerman`, `Jepang`), `Switch` (aktif/nonaktif), `Button`, `Modal` (edit catatan), `AlertDialog` (konfirmasi hapus), `Badge`, `Skeleton`.
- **State:**
  - *Empty:* `"Belum ada catatan bahasa pribadi. Catatan akan terkumpul otomatis setelah sesi wawancara selesai."`
  - *Success:* Daftar kartu catatan dengan badge kategori (`Tata Bahasa`, `Kosakata`, `Register`, `Pengucapan`), frekuensi kemunculan (`tabular-nums`), toggle `Switch` aktif, tombol edit, dan tombol hapus.
- **Query/Mutation:** `useLanguageNotes(targetLang)`, `useUpdateLanguageNote()`, `useDeleteLanguageNote()` (invalidate `queryKeys.languageNotes(userId)`).
- **Acceptance:** `AC-PROF-FE-002` — Filter bahasa bekerja; menonaktifkan atau menghapus catatan langsung memperbarui daftar.

---

## 3. Komponen, Hook & Struktur Folder

```text
components/prof/
  ProfileReviewCard.tsx
  SkillsTagEditor.tsx
  LanguageNotesManager.tsx
hooks/use-profile.ts          # useProfile, useExtractProfile, useUpdateProfile
hooks/use-language-notes.ts   # useLanguageNotes, useUpdateLanguageNote, useDeleteLanguageNote
```

---

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Tampilkan `fieldErrors` di bawah input terkait. |
| `NOT_FOUND` | 404 | `"Dokumen atau catatan tidak ditemukan."` |
| `QUOTA_EXCEEDED` | 429 | Tampilkan modal/banner kuota habis dengan tombol ke `/contoh`. |
| `EVALUATION_INVALID_OUTPUT` / `PROVIDER_UNAVAILABLE` | 502 | `"AI sedang sibuk atau gagal membaca CV. Silakan coba lagi atau isi manual."` |

---

## 5. Fixture Stub (bila BE belum `Done`)
`hooks/use-profile.ts` dan `hooks/use-language-notes.ts` menyediakan fixture `ProfileDTO` dan `LanguageNoteDTO[]` sesuai `types/profile.ts` saat `Pending — Stub BE`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Uji responsif `SkillsTagEditor` dan `LanguageNotesManager` di 360px.
- [ ] Pastikan `Switch` dan tombol hapus catatan menjadi sibling (bukan nested interactive).
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
