# SRS SET — Frontend
**Modul:** Pengaturan dan Privasi (`SET`) · **Feature PRD:** F-SET-01—05 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `7cac753`)
**SRS BE terkait:** `docs/srs/be/SRS_SET_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.13, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §7.9

---

## 1. Ringkasan dan Layar

Modul `SET` mencakup halaman **Privasi & Cara Kerja** (`/privacy`, `H10`, publik agar juri dan calon pengguna dapat membaca transparansi AI & atribusi `robot-heads` sebelum mendaftar) serta halaman **Pengaturan Akun & Memori** (`/settings`, `H14`, terproteksi).

| Layar | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Privasi dan Cara Kerja | H10 | `/privacy` | Publik | `max-w-4xl mx-auto` |
| Pengaturan Akun | H14 | `/settings` | Wajib login + consent | Kartu tematik bertumpuk `max-w-3xl` |

### Alur UX Utama
```text
Halaman Publik /privacy:
  → Penjelasan Data Tersimpan vs Tidak Tersimpan + Cara Kerja AI + Atribusi robot-heads & Pipit/Saylo

Halaman Terproteksi /settings:
  → Kartu 1: Identitas & Preferensi Default (nama, bahasa target default, mode default)
  → Kartu 2: Catatan Bahasa Pribadi (komponen LanguageNotesManager dari PROF)
  → Kartu 3: Persetujuan Privasi (status granted + opsi cabut persetujuan)
  → Kartu 4: Zona Berbahaya (Hard Delete permanen dengan ketik "HAPUS")
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| FAQ & Transparansi AI | `ui-libbrary/spectrum-ui/.../faq-section.tsx` & `compare/faq-accordion.tsx` | Adaptasi untuk bagian Cara Kerja AI & Privasi di `/privacy`. |
| Kartu Pengaturan & Privasi | `ui-libbrary/spectrum-ui/.../cards/cookie-settings.tsx` | Adaptasi pola kartu tematik dengan `Switch`/`Select` untuk `AccountSettingsCard`. |
| Form, Dialog & Kontrol | `ui-libbrary/heroui`: `Card`, `Form`, `TextField`, `Input`, `Select`, `Button`, `Badge`, `Accordion`, `AlertDialog`, `Modal`, `Alert`, `Skeleton`, `Separator`, `Link` | Gunakan `Button variant="danger"` dan compound `Modal.Backdrop/Container/Dialog` + `AlertDialog.Backdrop/Container/Dialog` HeroUI v3 untuk Zona Berbahaya. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `ShieldCheck`, `Trash`, `User`, `WarningTriangle`, `CheckCircle`, `Lock`. |

---

## 3. Functional Requirements

### FR-SET-FE-001: Halaman Privasi, Cara Kerja & Atribusi (`/privacy`) (Status: Implemented)
- **Feature:** F-SET-02
- **Komponen UI Library:** `Card`, `Accordion`, `Badge`, `Separator`, `Link`, plus `faq-accordion`.
- **Konten Wajib:**
  1. Penjelasan transparan apa yang disimpan (hanya teks CV & jawaban) dan apa yang **tidak pernah disimpan** (berkas PDF/DOCX asli & rekaman suara).
  2. Cara kerja AI (ekstraksi profil, rencana 6 topik, evaluasi dua jalur, verifikasi kutipan, Jejak Keputusan) + keterbukaan pemakaian AI saat pengembangan.
  3. Atribusi wajib lisensi MIT **`robot-heads`** dan catatan referensi desain (*8B.com Pipit & Saylo*).
- **Acceptance:** `AC-SET-FE-001` — Dapat diakses publik tanpa login; atribusi `robot-heads` terlihat jelas.

### FR-SET-FE-002: Pengaturan Profil, Preferensi Default & Kelola Persetujuan (Status: Implemented)
- **Feature:** F-SET-01, F-SET-04
- **Memakai API:** `API-SET-001` (`GET /api/me/settings`), `API-SET-002` (`PATCH /api/me/settings`), `API-SET-003` (`POST /api/me/consent/revoke`)
- **Komponen UI Library:** `Card`, `Form`, `TextField`, `Input`, `Select`, `Button`, `Badge`, `Skeleton`, `Alert`.
- **State UI (5 State Wajib):**
  - *Loading:* `Skeleton` 3 kartu pengaturan.
  - *Error:* `Alert` + tombol `"Muat Ulang Pengaturan"`.
  - *Disabled (Dirty State):* Tombol `"Simpan Perubahan"` disabled jika belum ada perubahan pada form atau saat `isPending`.
  - *Success:* Tampilkan `Alert` konfirmasi singkat `"Pengaturan berhasil disimpan."` setelah mutasi sukses.
- **Query/Mutation:** `useSettings()` (`staleTime: 60_000`), `useUpdateSettings()` (`retry: 0`), `useRevokeConsent()` (`retry: 0`).
- **Catatan kontrak dari BE (`EXEC-011`, `CC-09`):** `PATCH /api/me/settings`
  menerima field `preferredUiLang` (tambahan, aditif). Body **wajib berisi
  minimal satu field** — body kosong ditolak `400 VALIDATION_ERROR`
  (`fieldErrors` per field). `name` minimal 2 karakter (kalau ada).
  `defaultTargetLang` & `defaultMode` disimpan di tabel `profiles`; bila
  profil belum ada, BE membuatnya otomatis (upsert).
- **Acceptance:** `AC-SET-FE-002` — Perubahan nama/preferensi tersimpan; mencabut persetujuan langsung memunculkan `ConsentModal` atau mengarahkan ke status non-aktif.

### FR-SET-FE-003: Zona Berbahaya — Hard Delete Akun (Status: Implemented)
- **Feature:** F-SET-03
- **Memakai API:** `API-SET-004` (`DELETE /api/me`), `API-SET-005` (`GET /api/me/export`, **API baru** `CC-10` — untuk tombol "Unduh semua data saya")
- **Komponen UI Library:** `Card` (border merah semantik lembut), `Button` (`variant="danger"`), `Modal` / `AlertDialog`, `TextField`, `Input`, `FieldError`.
- **State UI:**
  - Dinonaktifkan untuk `DEMO_JUDGE` dengan pesan ramah `"Akun demo tidak dapat dihapus permanen. Gunakan tombol Reset Data Demo."`
  - Modal konfirmasi meminta pengguna mengetik **`"HAPUS"`** (case-sensitive) sebelum tombol konfirmasi final aktif.
- Setelah sukses, panggil `queryClient.clear()`, hapus draf lokal, dan redirect ke `/`.
- **Catatan kontrak dari BE (`EXEC-011`, `CC-10`):** `DELETE /api/me` menolak
  body yang `confirmationText`-nya bukan persis `"HAPUS"` (case-sensitive) →
  `400 VALIDATION_ERROR` dengan `fieldErrors.confirmationText`. Respons sukses
  `{ deleted: true, id }`. `GET /api/me/export` mengembalikan JSON seluruh
  data pengguna (tanpa `password_hash`); FE bisa mengunduhnya sebagai berkas.
- **Acceptance:** `AC-SET-FE-003` — Modal konfirmasi wajib mengetik `"HAPUS"`; tidak bisa terpicu karena klik tidak sengaja.

---

## 4. Spesifikasi Form & Validasi Client

| Field | Tipe | Aturan Validasi Client | Pesan Error UI |
|---|---|---|---|
| `name` | `string` | Trim 2–80 karakter | `"Nama minimal 2 dan maksimal 80 karakter."` |
| `defaultTargetLang` | `enum` | `'en-US' \| 'de-DE' \| 'ja-JP'` | — |
| `defaultMode` | `enum` | `'simulation' \| 'practice'` | — |
| `confirmationText` | `string` | Wajib persis `"HAPUS"` | `"Ketik HAPUS dengan huruf kapital untuk melanjutkan."` |

---

## 5. Komponen, Hook & Struktur Folder

```text
app/(public)/privacy/page.tsx
app/(app)/settings/page.tsx
components/settings/
  AccountSettingsCard.tsx
  ConsentManagementCard.tsx
  DangerZoneDeleteCard.tsx
hooks/use-settings.ts         # useSettings, useUpdateSettings, useRevokeConsent, useDeleteAccount
```

---

## 6. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Tampilkan `FieldError` di bawah input terkait. |
| `FORBIDDEN` | 403 | `"Akun demo tidak dapat dihapus permanen. Gunakan tombol Reset Data Demo."` |
| `INTERNAL_ERROR` | 500 | `"Gagal memproses permintaan. Silakan coba lagi."` |

---

## 7. Verification Notes
`hooks/use-settings.ts` menyediakan data uji kompatibel `UserSettingsDTO` sesuai `types/settings.ts`.

---

## 8. Edge Cases, Checklist & Open Issues
- **Edge Cases:** Pengguna mengetik `"hapus"` huruf kecil di modal konfirmasi (tombol tetap disabled); setelah hard delete, menekan tombol Back browser tidak menampilkan data sensitif dari cache (`queryClient.clear()`).
- **Checklist Implementasi:**
  - [ ] Modal `DangerZoneDeleteCard` memakai `flex flex-col sm:flex-row flex-wrap gap-2.5` (anti-overlap).
  - [ ] Seluruh ikon berasal dari `iconoir-react`.
- HeroUI v3 dan `iconoir-react` sudah dipakai pada implementasi saat ini.
- **`[ISI]` F-SET-05 (UI Bahasa Inggris):** Fitur `Low` (Batch 5 Stretch); default MVP adalah Bahasa Indonesia.

---

## 9. Kontrak DTO Bersama (`types/settings.ts`) & Copy Keys

```ts
export interface UserSettingsDTO {
  id: string;
  name: string;
  email: string;
  role: "LEARNER" | "DEMO_JUDGE" | "ADMIN";
  preferredUiLang: "id" | "en";
  defaultTargetLang: "en-US" | "de-DE" | "ja-JP";
  defaultMode: "simulation" | "practice";
  consent: {
    status: "pending" | "granted" | "revoked";
    version: string;
    grantedAt: string | null;
  };
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `set.privacy.title` | `"Privasi & Cara Kerja InterviU"` |
| `set.account.saveCta` | `"Simpan Perubahan"` |
| `set.danger.title` | `"Zona Berbahaya — Hapus Akun Permanen"` |
| `set.danger.confirmPrompt` | `"Ketik HAPUS dengan huruf kapital untuk menghapus seluruh data Anda secara permanen."` |

---

## 10. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Kartu tematik bertumpuk 1 kolom penuh (`gap-4`); tombol di modal Zona Berbahaya `flex-col gap-2.5`. |
| **Tablet (`768px`)** | Terpusat `max-w-3xl mx-auto`; tombol modal `flex-row justify-end gap-2.5`. |
| **Desktop (`1280px+`)** | Terpusat `max-w-3xl mx-auto` di dalam `AppShell` dengan jarak antar kartu `space-y-6`. |

- **Standardisasi Codebase:** Pemanggilan API lewat `lib/api-client.ts`; `queryKeys.me`; seluruh ikon dari `iconoir-react`.
