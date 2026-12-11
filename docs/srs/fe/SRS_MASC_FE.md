# SRS MASC — Frontend
**Modul:** Maskot (`MASC`) · **Feature PRD:** F-MASC-01—07 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `N/A` (isyarat `delivery.tone` didefinisikan di `SRS_INT_BE.md`)
**Sumber kebenaran:** `01_PRD.md` §3.8 & §5, `00_PROJECT_CONTEXT.md` §6, `00_TECH_STACK.md` §2 & §6, `00_CODEBASE.md` §10

---

## 1. Ringkasan dan Layar

Modul `MASC` membungkus pustaka `robot-heads` (lisensi MIT) dalam satu komponen terisolasi `components/mascot/Mascot.tsx`. Maskot memberi kehadiran visual bagi AI agent untuk menurunkan rasa tegang pengguna dan menampilkan **status teknis agent**, bukan sebagai penilai kualitas jawaban.

| Layar | Kode | Rute | Status Maskot yang Muncul |
|---|---|---|---|
| Landing & Beranda | H1, H13 | `/`, `/home` | `idle` |
| Pahami | H3 | `/understand/[sessionId]` | `thinking` (saat ekstrak/susun rencana) |
| Ruang Wawancara | H5 | `/room/[sessionId]` | `listening`, `thinking`, `speaking`, `happy` (giliran 1 & 6), `error` |
| Laporan | H6 | `/report/[sessionId]` | `happy` |
| Sesi Contoh & Sistem | — | `/contoh`, offline/kuota | `offline` |

---

## 2. Functional Requirements

### FR-MASC-FE-001: Wrapper Komponen `robot-heads` Terisolasi (Status: Pending)
- **Feature:** F-MASC-01, F-MASC-07
- **Aturan Keras:** `robot-heads` **hanya boleh di-import** di `components/mascot/Mascot.tsx`. Halaman dan komponen lain hanya mengimpor `Mascot` dengan props `{ state, level?, size?, className? }`.
- **Selaras Tema:** Props warna (`color`, `trimColor`, `screenColor`) disuntikkan dari token desain proyek (`DESIGN.md` / CSS variables) agar menyatu dengan nuansa dewasa.
- **Atribusi:** Lisensi MIT `robot-heads` wajib tercantum di `README.md` dan halaman `/privacy` (`SET`).
- **Acceptance:** `AC-MASC-FE-001` — Grep `robot-heads` di luar `components/mascot/` bernilai `0` kemunculan.

### FR-MASC-FE-002: State Machine Berbasis Kejadian Nyata & Sinkron Audio (Status: Pending)
- **Feature:** F-MASC-02, F-MASC-03, F-MASC-05, F-MASC-06
- **Hook:** `hooks/use-mascot-state.ts`
- **Aturan Pemetaan State:**
  - Request LLM/ekstraksi menunggu respons → `thinking`.
  - Audio TTS sedang `play` → `speaking` + `level` (0–1) dari `AnalyserNode` (`use-audio-level.ts`).
  - Audio selesai / mic aktif / textarea fokus → `listening`.
  - `delivery.tone === 'probing'` → dipetakan ke state pustaka `thinking`.
  - `offline` / kuota habis → dipetakan ke state pustaka `sleeping`.
  - Mic/TTS/provider gagal → `error` (**selalu menimpa** isyarat `delivery.tone`).
  - Giliran 1 pembuka & giliran 6/laporan selesai → `happy`.
- **Aturan Non-Menilai:** Ekspresi ditahan minimal **400 ms** agar tidak berkedip liar; di Mode Simulasi, maskot bersikap netral dan **tidak pernah** menampilkan ekspresi sedih, kecewa, atau marah terhadap kualitas jawaban.
- **Acceptance:** `AC-MASC-FE-002` — Transisi state mulus tanpa flicker; tidak ada ekspresi negatif di mode Simulasi.

### FR-MASC-FE-003: Aksesibilitas & Reduced Motion (Status: Pending)
- **Feature:** F-MASC-04
- **Komponen UI Library:** `Badge` / teks status pendamping.
- **Aturan:**
  - Status maskot selalu disertai teks status terlihat (mis. `"Mendengarkan"`, `"Sedang berpikir"`, `"Berbicara"`) dan diumumkan lewat `aria-live="polite"`. Maskot tidak pernah menjadi satu-satunya penyampai informasi.
  - Hormati `prefers-reduced-motion`: set `paused={true}` atau kurangi gerak animasi `robot-heads` saat OS pengguna mengaktifkan reduced motion.
- **Acceptance:** `AC-MASC-FE-003` — Lolos uji `prefers-reduced-motion` dan screen reader membaca perubahan status.

---

## 3. Komponen, Hook & Struktur Folder

```text
components/mascot/
  Mascot.tsx            # Satu-satunya file yang mengimpor robot-heads
hooks/
  use-mascot-state.ts   # State machine + hold timer >= 400ms + mapping state
```

---

## 4. Mapping Error → Pesan UI
- Jika `canvas` / `robot-heads` gagal render atau browser tidak mendukung, tampilkan fallback badge status teks bersih tanpa memblokir Ruang Wawancara.

---

## 5. Fixture Stub
Dapat diuji langsung di halaman `/contoh` atau playground lokal dengan toggle manual `state` dan `level`.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Verifikasi tampilan state `robot-heads` (`idle`, `thinking`, `listening`, `speaking`, `happy`, `error`, `sleeping`) dan keselarasan warna props di playground sebelum finalisasi (`00_PROJECT_CONTEXT.md` §6).
- [ ] Pastikan `README.md` dan `/privacy` mencantumkan atribusi MIT `robot-heads`.
