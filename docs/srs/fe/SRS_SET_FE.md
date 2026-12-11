# SRS SET — Frontend
**Modul:** Pengaturan dan Privasi (`SET`) · **Feature PRD:** F-SET-01—05 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_SET_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.13, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §7.9

---

## 1. Ringkasan dan Layar

Modul `SET` mencakup halaman **Privasi & Cara Kerja** (`/privacy`, `H10`, publik agar juri dan pengguna bisa membaca transparansi AI & atribusi `robot-heads` sebelum daftar) serta halaman **Pengaturan Akun & Memori** (`/settings`, `H14`, terproteksi).

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Privasi dan Cara Kerja | H10 | `/privacy` | Publik |
| Pengaturan Akun | H14 | `/settings` | Wajib login + consent |

---

## 2. Functional Requirements

### FR-SET-FE-001: Halaman Privasi, Cara Kerja & Atribusi (Status: Pending)
- **Feature:** F-SET-02
- **Komponen UI Library:** `Card`, `Accordion`, `Badge`, `Separator`, `Link`.
- **Konten Wajib:**
  1. Penjelasan transparan apa yang disimpan (hanya teks CV & jawaban) dan apa yang **tidak pernah disimpan** (berkas PDF/DOCX asli & rekaman suara).
  2. Cara kerja AI (ekstraksi, rencana 6 topik, evaluasi dua jalur, verifikasi kutipan, Jejak Keputusan) + pemakaian AI saat pengembangan.
  3. Atribusi wajib lisensi MIT **`robot-heads`** dan catatan referensi desain (*Pipit / Saylo*).
- **Acceptance:** `AC-SET-FE-001` — Dapat diakses publik tanpa login; atribusi `robot-heads` terlihat jelas.

### FR-SET-FE-002: Pengaturan Profil, Preferensi Default & Kelola Persetujuan (Status: Pending)
- **Feature:** F-SET-01, F-SET-04
- **Memakai API:** `API-SET-001` (`GET /api/me/settings`), `API-SET-002` (`PATCH /api/me/settings`), `API-SET-003` (`POST /api/me/consent/revoke`)
- **Komponen UI Library:** `Card`, `Form`, `TextField`, `Input`, `Select`, `Button`, `Badge`, `Skeleton`, `Alert`.
- **State:** Form terbagi menjadi kartu tematik (*Identitas & Preferensi*, *Catatan Bahasa Pribadi* dari `PROF`, *Persetujuan Privasi*, *Zona Berbahaya*). Tombol `"Simpan Perubahan"` disabled saat belum ada perubahan (*dirty check*) atau sedang menyimpan (`isPending`).
- **Query/Mutation:** `useSettings()`, `useUpdateSettings()`, `useRevokeConsent()`.
- **Acceptance:** `AC-SET-FE-002` — Perubahan nama/preferensi tersimpan dengan feedback toast/alert konfirmasi.

### FR-SET-FE-003: Zona Berbahaya — Hard Delete Akun (Status: Pending)
- **Feature:** F-SET-03
- **Memakai API:** `API-SET-004` (`DELETE /api/me`)
- **Komponen UI Library:** `Card` (border merah lembut), `Button` (`danger`), `Modal` / `AlertDialog` (meminta pengguna mengetik `"HAPUS"` sebelum tombol konfirmasi aktif).
- **State:** Dinonaktifkan untuk `DEMO_JUDGE` dengan penjelasan ramah. Setelah sukses, bersihkan `queryClient.clear()` dan redirect ke `/`.
- **Acceptance:** `AC-SET-FE-003` — Modal konfirmasi wajib mengetik `"HAPUS"`; tidak bisa terpicu karena klik tidak sengaja.

---

## 3. Komponen, Hook & Struktur Folder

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

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `VALIDATION_ERROR` | 400 | Tampilkan `FieldError` (mis. `"Ketik HAPUS dengan huruf kapital untuk mengonfirmasi."`). |
| `FORBIDDEN` | 403 | `"Akun demo tidak dapat dihapus permanen. Gunakan tombol Reset Data Demo."` |

---

## 5. Fixture Stub (bila BE belum `Done`)
`hooks/use-settings.ts` menyediakan fixture `UserSettingsDTO` sesuai `types/settings.ts`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Pastikan modal `DangerZoneDeleteCard` memakai layout tombol `flex flex-wrap gap-2.5` (anti-overlap).
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
