# SRS PROF — Frontend
**Modul:** Profil dan Memori (`PROF`) · **Feature PRD:** F-PROF-01—06 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `7cac753`)
**SRS BE terkait:** `docs/srs/be/SRS_PROF_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.3, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6 & §7.9

---

## 1. Ringkasan dan Layar

Modul `PROF` menampilkan hasil ekstraksi profil dari CV agar pengguna dapat memeriksa, mengedit, dan mengonfirmasinya di layar **Pahami** (`/understand/[sessionId]`, kode layar `H3`), serta mengelola **Catatan Bahasa Pribadi** (memori kelemahan berulang lintas sesi) di Pengaturan/Beranda (`H14`, `H9`).

| Layar | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Pahami (Review Profil) | H3 | `/understand/[sessionId]` | Wajib login + pemilik sesi | 2-kolom desktop (`lg:grid-cols-12`) / stack mobile |
| Kelola Memori Bahasa | H14 / H9 | `/settings` & `/home` | Wajib login + consent | Daftar kartu terpusat `max-w-4xl` |

### Alur UX Utama
```text
Dari /setup setelah CV terunggah
  → navigasi ke /understand/[sessionId]
  → jika profil belum diekstrak → auto-trigger POST /api/profile/extract (Maskot: thinking)
  → tampilkan ProfileReviewCard (headline, summary, skills TagGroup, experiences, education)
  → pengguna dapat mengedit / menambah / menghapus item fakta CV
  → klik "Konfirmasi Profil" → PATCH /api/profile { isConfirmed: true } → lanjut susun Rencana (PLAN)
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Loading Ekstraksi AI | `ui-libbrary/cult-ui/.../ui/loading-carousel.tsx` | Adaptasi tips loading selama ekstraksi CV (bersihkan teks demo & `lucide-react` → `iconoir-react`; atau pakai versi ringan tanpa `embla-carousel-autoplay` bila ingin bundle minimal). |
| Daftar Keahlian (Skills) | `ui-libbrary/heroui`: `TagGroup`, `Tag`, `Chip` | Gunakan compound `<TagGroup><Label /><TagGroup.List><Tag><Tag.RemoveButton /></Tag></TagGroup.List><Description /><ErrorMessage /></TagGroup>` HeroUI v3. |
| Form, Panel & Kontrol | `ui-libbrary/heroui`: `Card`, `Form`, `TextField`, `TextArea`, `Label`, `Input`, `FieldError`, `Button`, `Switch`, `Tabs`, `Modal`, `AlertDialog`, `Badge`, `Skeleton`, `Alert` | Gunakan `Switch`, compound `Tabs.ListContainer/List/Tab/Panel`, `Modal.Backdrop/Container/Dialog`, dan `AlertDialog.Backdrop/Container/Dialog`. |
| Empty State Memori | `ui-libbrary/spectrum-ui/.../blocks/demos-empty-states.tsx` | Adaptasi pola empty state dengan CTA menuju `/setup`. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `User`, `Plus`, `Trash`, `EditPencil`, `CheckCircle`, `Brain`. |

---

## 3. Functional Requirements

### FR-PROF-FE-001: Tampilan & Edit Profil Hasil Ekstraksi (Status: Implemented)
- **Feature:** F-PROF-01, F-PROF-02
- **Memakai API:** `API-PROF-001` (`POST /api/profile/extract`), `API-PROF-002` (`GET /api/profile`), `API-PROF-003` (`PATCH /api/profile`)
- **Komponen UI Library:** `Card`, `Form`, `TextField`, `TextArea`, `Label`, `Input`, `TagGroup`, `Chip`, `Button`, `Skeleton`, `Alert`, `Badge`.
- **State UI (5 State Wajib):**
  - *Loading:* `Skeleton` berbentuk kartu profil + `loading-carousel` jujur (`"AI sedang membaca CV Anda..."`).
  - *Empty:* Jika belum ada CV/profil, tampilkan empty state + CTA `"Unggah CV di Setup"` (`/setup`).
  - *Error:* Bila ekstraksi gagal (`502`), tampilkan `Alert` ramah + tombol `"Coba Ekstrak Ulang"` dan `"Isi Profil Manual"`.
  - *Disabled:* Tombol `"Konfirmasi Profil"` disabled saat mutasi berjalan (`isPending`).
  - *Success:* Form terisi fakta CV; badge `"Perlu Konfirmasi"` berubah menjadi `"Terkonfirmasi"` setelah `PATCH /api/profile`.
- **Query/Mutation:** `useProfile()` (`staleTime: 5 * 60_000`), `useExtractProfile()` (`retry: 0`), `useUpdateProfile()` (`retry: 0`, invalidate `queryKeys.profile(userId)`).
- **Copy key:** `prof.understand.title`, `prof.understand.confirmCta` (`"Konfirmasi Profil"`), `prof.understand.factHint` (`"Pastikan seluruh data sesuai CV Anda; AI tidak akan mengarang fakta di luar ini."`).
- **Aksesibilitas:** Setiap field memiliki `Label` dan `FieldError`; tombol hapus tag skill memiliki `aria-label="Hapus keahlian <nama>"` (bukan nested `<button>`).
- **Acceptance:** `AC-PROF-FE-001` — Pengguna dapat menambah/menghapus skill, mengedit pengalaman, dan menyimpan konfirmasi tanpa double-submit.

### FR-PROF-FE-002: Manajemen Catatan Bahasa Pribadi (Status: Implemented)
- **Feature:** F-PROF-03, F-PROF-05
- **Memakai API:** `API-PROF-004` (`GET /api/language-notes`), `API-PROF-005` (`PATCH` & `DELETE /api/language-notes/[noteId]`)
- **Komponen UI Library:** `Card`, `Tabs` (filter `Semua`, `Inggris`, `Jerman`, `Jepang`), `Switch`, `Button`, `Modal` (edit catatan), `AlertDialog` (konfirmasi hapus), `Badge`, `Skeleton`.
- **State UI:**
  - *Empty Data:* `"Belum ada catatan bahasa pribadi. Catatan akan terkumpul otomatis setelah sesi wawancara selesai."` + CTA `"Mulai Latihan"`.
  - *Empty Filter:* `"Tidak ada catatan untuk bahasa ini."` + tombol `"Lihat Semua Bahasa"`.
  - *Success:* Daftar kartu catatan dengan badge kategori (`Tata Bahasa`, `Kosakata`, `Register`, `Pengucapan`), frekuensi (`tabular-nums`), toggle `Switch` aktif, tombol edit, dan tombol hapus.
- **Query/Mutation:** `useLanguageNotes(targetLang)`, `useUpdateLanguageNote()`, `useDeleteLanguageNote()` (invalidate `queryKeys.languageNotes(userId)`).
- **Acceptance:** `AC-PROF-FE-002` — Filter bahasa bekerja; menonaktifkan atau menghapus catatan langsung memperbarui daftar.

---

## 4. Spesifikasi Form & Validasi Client

| Field | Tipe | Aturan Validasi Client | Pesan Error UI |
|---|---|---|---|
| `headline` | `string` | Maks 140 karakter | `"Judul profil maksimal 140 karakter."` |
| `summary` | `string` | Maks 1.000 karakter | `"Ringkasan maksimal 1.000 karakter."` |
| `skills[]` | `string[]` | Maks 40 item, tiap item 1–60 karakter | `"Maksimal 40 keahlian."` |
| `note.pattern` (Edit) | `string` | 3–200 karakter | `"Pola catatan minimal 3 dan maksimal 200 karakter."` |

---

## 5. Komponen, Hook & Struktur Folder

```text
components/prof/
  ProfileReviewCard.tsx
  SkillsTagEditor.tsx
  LanguageNotesManager.tsx
hooks/use-profile.ts          # useProfile, useExtractProfile, useUpdateProfile
hooks/use-language-notes.ts   # useLanguageNotes, useUpdateLanguageNote, useDeleteLanguageNote
```

---

## 6. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Tampilkan `fieldErrors` di bawah input terkait. |
| `NOT_FOUND` | 404 | `"Dokumen atau catatan tidak ditemukan."` |
| `QUOTA_EXCEEDED` | 429 | Buka `QuotaExceededModal` dengan tautan ke `/contoh`. |
| `EVALUATION_INVALID_OUTPUT` / `PROVIDER_UNAVAILABLE` | 502 | `"AI sedang sibuk atau gagal membaca CV. Silakan coba lagi atau isi profil secara manual."` |

---

## 7. Verification Notes
`hooks/use-profile.ts` dan `hooks/use-language-notes.ts` memakai `ProfileDTO` dan
`LanguageNoteDTO[]` dari kontrak live `types/profile.ts`; data uji hanya digunakan
untuk test dan fallback yang terdokumentasi.

---

## 8. Edge Cases, Checklist & Open Issues
- **Edge Cases:** CV tanpa pengalaman kerja (pelajar SMK) menghasilkan `experiences: []` yang tampil rapi dengan tombol `"+ Tambah Pengalaman/Proyek"`.
- **Checklist Implementasi:**
  - [ ] Uji responsif `SkillsTagEditor` dan `LanguageNotesManager` di 360px & 1280px.
  - [ ] Pastikan `Switch` dan tombol hapus catatan menjadi sibling (bukan nested interactive).
  - [ ] Seluruh ikon memakai `iconoir-react`.
- HeroUI v3 dan `iconoir-react` sudah dipakai pada implementasi saat ini.

---

## 9. Kontrak DTO Bersama (`types/profile.ts`) & Copy Keys

```ts
export interface ProfileDTO {
  id: string;
  headline: string;
  summary: string;
  skills: string[];
  experiences: Array<{
    role: string;
    organization: string;
    period: string;
    highlights: string[];
  }>;
  education: Array<{
    institution: string;
    degreeOrMajor: string;
    period: string;
  }>;
  languages: Array<{ name: string; selfLevel?: string }>;
  isConfirmed: boolean;
  updatedAt: string;
}

export interface LanguageNoteDTO {
  id: string;
  targetLang: "en-US" | "de-DE" | "ja-JP";
  category: "grammar" | "vocabulary" | "register" | "pronunciation" | "content";
  pattern: string;
  explanationId: string;
  frequency: number;
  isActive: boolean;
  lastSeenAt: string;
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `prof.understand.title` | `"Pahami Profil CV Anda"` |
| `prof.understand.confirmCta` | `"Konfirmasi Profil"` |
| `prof.notes.empty` | `"Belum ada catatan bahasa pribadi. Catatan akan terkumpul otomatis setelah sesi selesai."` |

---

## 10. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Form profil 1 kolom; tag skill membungkus rapi (`flex-wrap gap-2`); action bar `flex-col gap-2.5`. |
| **Tablet (`768px`)** | Form profil `max-w-2xl`; kartu Catatan Bahasa 1–2 kolom. |
| **Desktop (`1280px+`)** | Di `/understand/[sessionId]`, profil di kolom kiri (`lg:col-span-7`) dan rencana/konfigurasi di kanan (`lg:col-span-5`). |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; `queryKeys.profile(userId)` & `queryKeys.languageNotes(userId)`; seluruh ikon dari `iconoir-react`.
