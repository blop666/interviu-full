# SRS CAR — Frontend
**Modul:** Arah Karier (`CAR`) · **Feature PRD:** F-CAR-01—03 · **Versi:** 1.0
**Implementation Status:** Implemented
**SRS BE terkait:** `docs/srs/be/SRS_CAR_BE.md`

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.12, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `CAR` menyediakan halaman **Arah Karier** (`/career`, kode layar `H8`) untuk pengguna yang belum memiliki lowongan target. Pengguna melihat 2–3 saran posisi magang atau kerja pemula yang diturunkan hanya dari fakta CV mereka (tanpa klaim tes bakat resmi), lalu dapat langsung memilih satu saran untuk memulai sesi wawancara.

| Layar | Kode | Rute | Guard Akses | Layout Blueprint |
|---|---|---|---|---|
| Arah Karier | H8 | `/career` | Wajib login + consent | Hero 2 kolom (kartu Profil Aktif + tile "Cara kerjanya" 3 langkah bermaskot) + Disclaimer + Grid 2–3 kartu saran (`max-w-5xl`) |

### Alur UX Utama
```text
Pengguna di /setup klik "Belum punya lowongan? Lihat Arah Karier" → /career
  → Cek apakah Profile sudah ada (useProfile)
      ├─ Belum ada → tampilkan Empty State + CTA "Unggah CV di Setup" (/setup)
       └─ Ada → baca GET /api/career/suggestions; bila belum ada hasil, panggil POST satu kali
            → Tampilkan 2–3 CareerSuggestionCard + disclaimer bukan tes bakat
            → Pengguna klik "Latih Wawancara untuk Posisi Ini"
                  → POST /api/job-postings (sampleJobSummary) → POST /api/sessions → /understand/[sessionId]
```

---

## 2. Referensi UI Library & Blocks

| Elemen UI | Sumber & Nama Asli di `ui-libbrary/` | Catatan Adaptasi & Sanitasi |
|---|---|---|
| Kartu Saran Karier | `ui-libbrary/cult-ui/.../ui/shift-card.tsx` atau `ui-libbrary/heroui`: `Card` | Adaptasi kartu saran peran dengan badge bahasa target dan fakta CV sebagai teks ringan. |
| Empty State & Feedback | `ui-libbrary/spectrum-ui/.../blocks/demos-empty-states.tsx` & `ui-libbrary/heroui`: `Alert`, `Badge`, `Chip`, `Button`, `Skeleton`, `Spinner`, `Link` | Pastikan disclaimer bukan tes bakat tampil jelas menggunakan `Alert`. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `Compass`, `Suitcase`, `CheckCircle`, `ArrowRight`, `WarningTriangle`. |

---

## 3. Functional Requirements

### FR-CAR-FE-001: Tampilan Saran Arah Karier & Disclaimer (Status: Implemented)
- **Feature:** F-CAR-01, F-CAR-02
- **Memakai API:** `API-CAR-001` (`GET`/`POST /api/career/suggestions`), `API-PROF-002` (`GET /api/profile`)
- **Komponen UI Library:** `Card`, `Badge`, `Chip`, `Alert`, `Button`, `Skeleton`, `Link`.
- **Implementasi saat ini:** `app/(app)/career/page.tsx` — saran **dimuat otomatis** begitu profil tersedia (sesuai alur UX §1), tombol utama berubah jadi "Susun Ulang Saran"; kartu saran menampilkan badge bahasa (`English · en-US`), badge "Paling cocok" pada saran pertama, blok "Contoh lowongan" (`sampleJobSummary`), dan `matchedFacts` sebagai teks tanpa pill background agar kalimat panjang tetap natural.
- **State UI (5 State Wajib):**
  - *Empty (belum ada CV/profil):* Tampilkan pesan ramah `"Unggah CV Anda terlebih dahulu agar kami bisa memberi saran posisi yang relevan."` + CTA `"Unggah CV di Setup"` (`/setup`).
  - *Loading:* kartu proses dengan spinner, ikon pulse, progress bar bergerak, `role="status"`, dan pesan jujur bahwa CV sedang dibaca, dirapikan, lalu disimpan.
  - *Error:* `Alert` ramah + tombol `"Coba Lagi"`.
  - *Disabled:* Tombol generate ulang disabled saat mutasi berjalan.
  - *Success:* Tampilkan banner disclaimer (`"Saran ini disusun dari isi CV Anda sebagai inspirasi latihan, bukan tes bakat resmi."`) + 2–3 kartu saran berisi `roleTitle`, `rationaleId`, chip `matchedFacts` dari CV, dan badge `suggestedTargetLang`.
- **Query/Mutation:** `useSavedCareerSuggestions(profileId)` membaca hasil server; `useCareerSuggestions()` hanya generate/regenerate.
- **Catatan kontrak dari BE (`EXEC-011`):** `POST /api/career/suggestions`
  mengembalikan `{ isEstimation: true, disclaimerId, suggestions[] }` dengan
  **2–3** item. Tiap item: `{ id, roleTitle, rationaleId, matchedFacts[],
  suggestedTargetLang, sampleJobSummary }`. `id` & `rationaleId` dibuat BE
  (bukan dari model). `matchedFacts` **sudah difilter BE** terhadap fakta
  profil — facts yang tidak ada di CV tidak pernah sampai ke FE, dan
  `matchedFacts` tidak pernah kosong pada item yang lolos. `sampleJobSummary`
  minimal **30 karakter** dan aman langsung dikirim ke `POST /api/job-postings`.
  `disclaimerId` berisi kalimat disclaimer (bukan tes bakat) — FE tetap
  menampilkan banner disclaimer sendiri.
- **Acceptance:** `AC-CAR-FE-001` — Disclaimer bukan tes bakat selalu terlihat; kartu responsif 1 kolom di mobile (360px) dan 2–3 kolom di desktop (1280px).

### FR-CAR-FE-002: Lanjut Membuat Sesi dari Saran Karier (Status: Implemented)
- **Feature:** F-CAR-03
- **Memakai API:** `API-JOB-001` (`POST /api/job-postings` dengan `sampleJobSummary`) → `API-PLAN-001` (`POST /api/sessions`) → navigasi ke `/understand/[sessionId]`
- **Komponen UI Library:** `Button`, `Spinner`.
- **State UI:** Tombol `"Latih Wawancara untuk Posisi Ini"` pada kartu yang dipilih menampilkan `Spinner` dan menonaktifkan seluruh tombol kartu lain selama proses agar tidak terjadi pembuatan sesi ganda.
- **Query/Mutation:** `useStartSessionFromCareer()` (`retry: 0`).
- **Acceptance:** `AC-CAR-FE-002` — Klik 1 tombol langsung membuat lowongan sintetis & sesi baru lalu masuk ke `/understand/[sessionId]`.

---

## 4. Komponen, Hook & Struktur Folder

```text
app/(app)/career/page.tsx
components/career/
  CareerSuggestionCard.tsx  # Kartu peran + fakta CV + CTA mulai sesi
hooks/use-career.ts         # useCareerSuggestions, useStartSessionFromCareer
```

---

## 5. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `NOT_FOUND` | 404 | `"Profil CV belum ditemukan. Silakan unggah CV terlebih dahulu."` + CTA `/setup`. |
| `QUOTA_EXCEEDED` | 429 | Buka `QuotaExceededModal` + CTA `/contoh`. |
| `EVALUATION_INVALID_OUTPUT` / `PROVIDER_UNAVAILABLE` | 502 | `"Gagal menyusun saran arah karier. Silakan coba lagi."` |

---

## 6. Verification Notes
`hooks/use-career.ts` memanggil kontrak live melalui `lib/api-client.ts`; hasil saran
disimpan di server dan dibaca kembali pada pemuatan halaman. Fixture lama hanya
dipertahankan sebagai catatan kompatibilitas test, bukan jalur utama aplikasi.

---

## 7. Edge Cases, Checklist & Open Issues
- **Edge Cases:** CV dengan fakta minimal tetap menghasilkan 2 saran umum yang jujur tanpa mengarang pengalaman; teks `rationaleId` panjang tidak memotong tombol aksi di bagian bawah kartu.
- **Checklist Implementasi:**
  - [ ] Kartu saran memakai `flex flex-col justify-between` agar tombol aksi sejajar rapi dan tidak overlap di 360px.
  - [ ] Seluruh ikon berasal dari `iconoir-react`.
- HeroUI v3 dan `iconoir-react` sudah dipakai pada implementasi saat ini.

---

## 8. Kontrak DTO Bersama (`types/career.ts`) & Copy Keys

```ts
export interface CareerSuggestionItem {
  id: string;
  roleTitle: string;
  rationaleId: string;
  matchedFacts: string[];
  suggestedTargetLang: "en-US" | "de-DE" | "ja-JP";
  sampleJobSummary: string;
}

export interface CareerSuggestionsDTO {
  isEstimation: true;
  disclaimerId: string;
  suggestions: CareerSuggestionItem[];
}
```

| Copy Key | Teks Default (Bahasa Indonesia) |
|---|---|
| `car.page.title` | `"Arah Karier dari CV Anda"` |
| `car.page.disclaimer` | `"Saran ini disusun dari isi CV Anda sebagai inspirasi latihan, bukan tes bakat resmi."` |
| `car.card.startCta` | `"Latih Wawancara untuk Posisi Ini"` |
| `car.empty.title` | `"Unggah CV terlebih dahulu"` |
| `car.empty.cta` | `"Unggah CV di Setup"` |

---

## 9. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Grid 1 kolom (`grid-cols-1 gap-4`); tombol `"Latih Wawancara..."` lebar penuh (`w-full`). |
| **Tablet (`768px`)** | Grid 2 kolom (`md:grid-cols-2 gap-5`) dengan tinggi kartu seragam (`flex flex-col justify-between`). |
| **Desktop (`1280px+`)** | Grid 3 kolom (`lg:grid-cols-3 gap-6`) dalam kontainer `max-w-5xl mx-auto`. |

- **Standardisasi Codebase:** Pemanggilan API wajib lewat `lib/api-client.ts`; `queryKeys` sesuai `00_TECH_STACK.md` §5; dilarang membuat komponen UI di luar `ui-libbrary/`.

---

## 10. Checklist Implementasi & Acceptance Criteria Lengkap
- `AC-CAR-FE-003`: Tombol `"Latih Wawancara untuk Posisi Ini"` menonaktifkan seluruh kartu lain selama mutasi agar tidak membuat dua sesi.
- `AC-CAR-FE-004`: Jika kuota AI habis (`429`), modal `QuotaExceededModal` muncul dengan CTA langsung menuju `/contoh`.
- [ ] Uji keyboard navigation (`Tab` antar kartu saran dan tombol CTA) serta fokus terlihat.
- [ ] Uji `npx tsc --noEmit`, `npm run lint`, dan `npm run build` setelah implementasi modul `CAR`.
- [ ] Perbarui status `FR-CAR-FE-001`—`002` dan registri wiring di `docs/00_SRS_INDEX.md` setelah verifikasi live.
- `AC-CAR-FE-005`: Klik `"Unggah CV di Setup"` pada empty state mengarahkan ke `/setup` tanpa error.
- [ ] Uji responsivitas 360px (1 kolom), 768px (2 kolom), dan 1280px (3 kolom) tanpa horizontal scroll.
- [ ] Uji screen reader: banner disclaimer terbaca jelas sebelum daftar kartu saran.
- [ ] Pastikan `matchedFacts` hanya menampilkan fakta yang benar-benar ada di `ProfileDTO`.
- [ ] Verifikasi tidak ada komponen buatan dari nol di `components/career/`.
