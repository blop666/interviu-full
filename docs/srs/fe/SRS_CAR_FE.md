# SRS CAR — Frontend
**Modul:** Arah Karier (`CAR`) · **Feature PRD:** F-CAR-01—03 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_CAR_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.12, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `CAR` menyediakan halaman **Arah Karier** (`/career`, `H8`) untuk pengguna yang belum memiliki lowongan target. Pengguna melihat 2–3 saran peran berdasarkan CV mereka, lalu dapat langsung memilih satu saran untuk memulai sesi wawancara.

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Arah Karier | H8 | `/career` | Wajib login + consent |

---

## 2. Functional Requirements

### FR-CAR-FE-001: Tampilan Saran Arah Karier & Disclaimer (Status: Pending)
- **Feature:** F-CAR-01, F-CAR-02
- **Memakai API:** `API-CAR-001` (`POST /api/career/suggestions`), `API-PROF-002` (`GET /api/profile`)
- **Komponen UI Library:** `Card`, `Badge`, `Chip`, `Alert` (disclaimer bukan tes bakat), `Button`, `Skeleton`.
- **State:**
  - *Empty (belum ada CV/profil):* Arahkan dengan CTA `"Unggah CV Terlebih Dahulu"` menuju `/setup`.
  - *Loading:* `Skeleton` 3 kartu saran peran.
  - *Error:* `Alert` + tombol `"Coba Lagi"`.
  - *Success:* Tampilkan 2–3 kartu saran berisi `roleTitle`, `rationaleId`, chip `matchedFacts` dari CV, dan `suggestedTargetLang`.
- **Query/Mutation:** `useCareerSuggestions()` (`retry: 0`).
- **Acceptance:** `AC-CAR-FE-001` — Disclaimer bukan tes bakat selalu terlihat; kartu responsif 1 kolom di mobile dan 2–3 kolom di desktop.

### FR-CAR-FE-002: Lanjut Membuat Sesi dari Saran Karier (Status: Pending)
- **Feature:** F-CAR-03
- **Memakai API:** `API-JOB-001` (simpan `sampleJobSummary` sebagai `rawText` lowongan) → `API-PLAN-001` (`POST /api/sessions`) → arahkan ke `/understand/[sessionId]`
- **Komponen UI Library:** `Button`, `Spinner`.
- **State:** Tombol `"Latih Wawancara untuk Posisi Ini"` disabled + `Spinner` saat membuat sesi; mencegah klik ganda.
- **Acceptance:** `AC-CAR-FE-002` — Klik 1 tombol langsung membuat lowongan sintetis & sesi baru lalu masuk ke `/understand/[sessionId]`.

---

## 3. Komponen, Hook & Struktur Folder

```text
app/(app)/career/page.tsx
components/career/
  CareerSuggestionCard.tsx
hooks/use-career.ts         # useCareerSuggestions
```

---

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `NOT_FOUND` | 404 | `"Profil CV belum ditemukan. Silakan unggah CV terlebih dahulu."` + CTA `/setup`. |
| `QUOTA_EXCEEDED` | 429 | Banner kuota habis + CTA `/contoh`. |
| `PROVIDER_UNAVAILABLE` | 502 | `"Gagal menyusun saran arah karier. Silakan coba lagi."` |

---

## 5. Fixture Stub (bila BE belum `Done`)
`hooks/use-career.ts` menyediakan fixture `CareerSuggestionsDTO` (2–3 saran posisi magang/junior) sesuai `types/career.ts`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Pastikan kartu saran tidak memiliki tombol overlap di layar 360px.
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
