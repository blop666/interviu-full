# SRS MASC — Frontend
**Modul:** Maskot (`MASC`) · **Feature PRD:** F-MASC-01—07 · **Versi:** 1.0
**Implementation Status:** Implemented in the current FE+BE monorepo snapshot (commit `98a739f`)
**SRS BE terkait:** `N/A` (isyarat `delivery.tone` didefinisikan di `docs/srs/be/SRS_INT_BE.md`)

**Last verified:** 27 December 2026 · typecheck, lint, and 35 test files / 291 tests passed.
**Sumber kebenaran:** `01_PRD.md` §3.8 & §5, `00_PROJECT_CONTEXT.md` §6, `00_TECH_STACK.md` §2 & §6, `00_CODEBASE.md` §10

---

## 1. Ringkasan dan Layar

Modul `MASC` membungkus **dua** pustaka MIT dalam dua komponen terisolasi: **`robot-heads`** (`components/mascot/Mascot.tsx`) untuk seluruh halaman kecuali Ruang Wawancara, dan **`visi-react`** (WebGL agent avatar, `components/mascot/VisiMascot.tsx`) **hanya** di Ruang Wawancara. Keduanya memakai kontrak state internal yang sama (`MascotAppState`). Maskot memberi kehadiran visual bagi AI agent untuk menurunkan rasa tegang pengguna dan menampilkan **status teknis agent**, bukan sebagai penilai kualitas jawaban.

| Render | Pustaka | Layar | Catatan |
|---|---|---|---|
| `Mascot` | `robot-heads` | `/`, `/home`, `/practice`, `/report`, `/understand`, `/contoh`, dll. | Wajah robot TV, warna lewat props `color`/`trimColor`/`screenColor` |
| `VisiMascot` | `visi-react` | `/room/[sessionId]` | Avatar agent WebGL, warna lewat opsi `colours` per feeling (`DESIGN.md` §4.2) |

| Layar | Kode | Rute | Status Maskot yang Muncul |
|---|---|---|---|
| Landing & Beranda | H1, H13 | `/`, `/home` | `idle` |
| Pahami | H3 | `/understand/[sessionId]` | `thinking` (saat ekstrak profil / susun rencana) |
| Ruang Wawancara | H5 | `/room/[sessionId]` | `listening`, `thinking`, `speaking`, `happy` (giliran 1 & 6), `error` |
| Laporan | H6 | `/report/[sessionId]` | `happy` |
| Sesi Contoh & Sistem | — | `/contoh`, offline/kuota | `offline` |

### Alur State Machine Maskot
```text
Kejadian Nyata Aplikasi
  ├─ Offline / Kuota Habis ─────────────────────────→ sleeping / idle+calm (label: "Mode Offline / Contoh")
  ├─ Mic / TTS / Provider Gagal (override semua) ──→ error / idle+startled (label: "Gangguan koneksi/suara")
  ├─ Request LLM / Ekstraksi Menunggu ─────────────→ thinking (label: "Sedang memproses...")
  ├─ Audio TTS Sedang Diputar (play) ──────────────→ speaking + level (0..1 dari AnalyserNode)
  ├─ Mic Aktif / Input Fokus / Audio Selesai ──────→ listening (label: "Mendengarkan")
  ├─ Giliran 1 / Giliran 6 / Laporan Selesai ──────→ happy    (label: "Siap!" / "Selesai!")
  └─ Tidak Ada Aktivitas ──────────────────────────→ idle     (label: "Siap membantu")
```

---

## 2. Referensi UI Library & Aturan Isolasi

| Elemen UI | Sumber & Nama Asli | Catatan Adaptasi & Aturan Keras |
|---|---|---|
| Kepala Maskot (di luar Room) | `robot-heads` (MIT, React ≥ 18, canvas 2D) | **Hanya boleh di-import** di `components/mascot/Mascot.tsx`. Props: `state`, `color`, `trimColor`, `screenColor`, `size`, `speed`, `paused`, `interactive`. |
| Avatar Maskot (Room) | `visi-react` (MIT, React 18/19, WebGL) | **Hanya boleh di-import** di `components/mascot/VisiMascot.tsx`. API: `createVisi({ figure, restingMood, colours })`, method `idle/listen/think/speak/feel/voice`, komponen `<Visi>` (props `visi`, `framing`, `still`, `label`). |
| Status & Aksesibilitas | `ui-libbrary/heroui`: `Badge`, `Surface`, `Tooltip` | Pasangkan status visual dengan `Badge` teks & `aria-live="polite"`. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `Microphone`, `Sparks`, `WarningTriangle`, `CheckCircle`. |

---

## 3. Functional Requirements

### FR-MASC-FE-001: Wrapper Komponen Maskot Terisolasi (Status: Implemented)
- **Feature:** F-MASC-01, F-MASC-07
- **Aturan Keras:** `robot-heads` tidak boleh di-import di file halaman atau komponen lain selain `components/mascot/Mascot.tsx`; `visi-react` hanya boleh di-import di `components/mascot/VisiMascot.tsx`.
- **Penyelarasan Tema (`DESIGN.md`):** Props warna `color`, `trimColor`, `screenColor` diambil dari token palet proyek (`#f2f1fa`, `#3930b8`, `#26225e` — `DESIGN.md` §1 & §4.1) agar menyatu dengan nuansa dewasa Pipit-inspired (`RK-NEW-01`).
- **Penyelarasan Tema Visi (`DESIGN.md` §4.2):** Opsi `colours` diisi per feeling (`calm`, `curious`, `warm`, `delighted`, `startled`) dengan token palet InterviU, urutan crown kepala → dasar badan.
- **Atribusi:** Lisensi MIT `robot-heads` wajib tercantum di `README.md` dan halaman `/privacy` (`SET`).
- **Acceptance:** `AC-MASC-FE-001` — Pencarian `robot-heads` di luar `components/mascot/Mascot.tsx` dan `visi-react` di luar `components/mascot/VisiMascot.tsx` menghasilkan `0` kemunculan.

### FR-MASC-FE-002: State Machine Berbasis Kejadian Nyata & Sinkron Audio (Status: Implemented)
- **Feature:** F-MASC-02, F-MASC-03, F-MASC-05, F-MASC-06
- **Hook:** `hooks/use-mascot-state.ts`
- **Aturan Pemetaan:**
  - `delivery.tone === 'probing'` → dipetakan ke state `robot-heads` `thinking`.
  - `offline` → dipetakan ke state `robot-heads` `sleeping`.
  - `error` selalu menimpa isyarat `delivery.tone`.
  - Ekspresi ditahan minimal **400 ms** agar tidak berkedip liar saat transisi cepat.
  - **Aturan Non-Menilai:** Di Mode Simulasi, maskot bersikap netral untuk semua kualitas jawaban dan **tidak pernah** menampilkan ekspresi sedih, kecewa, atau marah.
- **Aturan Pemetaan ke Visi (Room):** `idle → idle/calm`, `listening → listening/curious`, `thinking → thinking/calm`, `speaking → speaking/warm`, `probing → thinking/curious`, `happy → idle/delighted`, `error → idle/startled`, `offline → idle/calm`. Feeling negatif (`angry`, `deflated`, `disdainful`) **dilarang**.
- **Aturan Ukuran di Room:** `VisiMascot size="full"` (kotak `clamp(200px, min(56vh, 84vw), 560px)`) dipakai untuk panggung panggilan layar penuh; status maskot di Room mengikuti fase panggilan (`idle → requesting → speaking → listening → processing → error`). Label status disembunyikan (`showLabel={false}`) karena panggung harus bersih seperti pada panggilan video; teks status tetap terbaca lewat `aria-label` orb.
- **Acceptance:** `AC-MASC-FE-002` — Transisi state mulus tanpa flicker; tidak ada ekspresi negatif di mode Simulasi.

### FR-MASC-FE-003: Aksesibilitas & Reduced Motion (Status: Implemented)
- **Feature:** F-MASC-04
- **Komponen UI Library:** `Badge`, `Surface`.
- **Aturan:**
  - Status maskot selalu disertai teks status terlihat (mis. `"Mendengarkan"`, `"Sedang berpikir"`, `"Berbicara"`) di dalam `aria-live="polite"`. Maskot tidak pernah menjadi satu-satunya penyampai informasi.
  - Hormati `prefers-reduced-motion`: baca `window.matchMedia("(prefers-reduced-motion: reduce)")` dan set `paused={true}` pada `robot-heads`.
- **Visi:** `visi-react` membaca `prefers-reduced-motion` sendiri dan merender gambar diam (`still`), sehingga tidak perlu `paused` manual.
- **Acceptance:** `AC-MASC-FE-003` — Lolos uji `prefers-reduced-motion` dan screen reader membaca perubahan status.

---

## 4. Komponen, Hook & Struktur Folder

```text
components/mascot/
  Mascot.tsx            # Satu-satunya file yang mengimpor robot-heads
  VisiMascot.tsx        # Satu-satunya file yang mengimpor visi-react (khusus Ruang Wawancara)
  labels.ts             # Teks status yang dipakai kedua render
hooks/
  use-mascot-state.ts   # State machine + hold timer >= 400ms + mapping state
```

---

## 5. Mapping Error & Fallback
- Jika `<canvas>` atau `robot-heads` gagal render di perangkat lama, `Mascot.tsx` menangkap error lewat fallback bersih berupa avatar status `Surface` + `Badge` teks + ikon `iconoir-react` tanpa memblokir Ruang Wawancara.
- `visi-react` menangkap kegagalan WebGL di dalam `<Visi>`: canvas tetap kosong, teks status `aria-live` tetap terbaca, dan halaman tidak ikut error.

---

## 6. Verification Notes
Dapat diuji langsung di halaman `/contoh` atau playground lokal dengan toggle manual `state` dan `level`.

---

## 7. Edge Cases, Checklist & Open Issues
- **Edge Cases:** Perubahan status beruntun dalam < 400 ms ditahan oleh hold timer; ukuran maskot menyesuaikan viewport (`sm` di mobile 360px agar tidak memakan ruang composer).
- **Checklist Implementasi:**
  - [ ] Verifikasi tampilan 7 state `robot-heads` dan keselarasan warna props di playground sebelum finalisasi (`00_PROJECT_CONTEXT.md` §6).
  - [ ] Pastikan `README.md` dan `/privacy` mencantumkan atribusi MIT `robot-heads` **dan** `visi-react`.
  - [ ] Seluruh ikon pendamping berasal dari `iconoir-react`.

---

## 8. Kontrak Props (`components/mascot/Mascot.tsx` & `components/mascot/VisiMascot.tsx`) & Copy Keys

```ts
export type MascotAppState =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "probing"
  | "happy"
  | "error"
  | "offline";

export interface MascotProps {
  state: MascotAppState;
  /** Audio RMS level ternormalisasi 0..1 dari AnalyserNode. BELUM diimplementasikan di kedua render. */
  level?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export interface VisiMascotProps {
  state: MascotAppState;
  /** `full` = panggung panggilan layar penuh di Ruang Wawancara. */
  size?: "sm" | "md" | "lg" | "xl" | "full";
  className?: string;
  showLabel?: boolean;
  /** Apa yang dipandangi Visi: `Vec` (arah tetap) atau ref elemen. `null` = menghadap depan. */
  target?: Vec | { readonly current: Element | null } | null;
}
```

> **Status `level`:** deklarasi ini sudah ada sejak versi SRS sebelumnya tetapi belum diimplementasikan di render mana pun. Alasannya: BE TTS masih stub sehingga tidak ada elemen audio yang bisa dianalisis, dan `createMediaElementSource` berisiko membuat audio TTS diam. Visi menyediakan `visi.voice(level)` untuk disambungkan saat pipeline TTS nyata berjalan.

| State Internal | Teks Status (`aria-live="polite"`) | Mapping ke `robot-heads` |
|---|---|---|
| `idle` | `"Siap membantu"` | `idle` |
| `listening` | `"Mendengarkan jawaban Anda"` | `listening` |
| `thinking` | `"Sedang memproses..."` | `thinking` |
| `speaking` | `"Interviewer sedang berbicara"` | `speaking` |
| `probing` | `"Menggali lebih dalam..."` | `thinking` |
| `happy` | `"Sesi siap / selesai!"` | `happy` |
| `error` | `"Gangguan suara/koneksi"` | `error` |
| `offline` | `"Mode offline / contoh"` | `sleeping` |

| State Internal | `visi-react` activity | `visi-react` feeling |
|---|---|---|
| `idle` | `idle` | `calm` |
| `listening` | `listening` | `curious` |
| `thinking` | `thinking` | `calm` |
| `speaking` | `speaking` | `warm` |
| `probing` | `thinking` | `curious` |
| `happy` | `idle` | `delighted` |
| `error` | `idle` | `startled` |
| `offline` | `idle` | `calm` |

---

## 9. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Ukuran `sm` (`72x72 px`) sejajar dengan `Badge` status di header Ruang Wawancara agar tidak memakan tinggi viewport. |
| **Tablet (`768px`)** | Ukuran `md` (`96x96 px`) di atas kartu pertanyaan. |
| **Desktop (`1280px+`)** | Ukuran `lg` (`128x128 px`) di panel kiri/atas Ruang Wawancara dan Landing. |
| **Room aktif (`lg+`)** | Ukuran `xl` (`clamp(190px, min(34vh, 70vw), 340px)`, `framing="bust"`) di panggung meeting; kotak canvas menentukan skala gambar, bukan piksel absolut. |

- **Standardisasi Codebase:** `robot-heads` hanya di-import di `components/mascot/Mascot.tsx` dan `visi-react` hanya di `components/mascot/VisiMascot.tsx`; komponen tidak mengenal nama vendor speech/LLM; `prefers-reduced-motion` wajib mematikan animasi.

---

## 10. Checklist Implementasi & Acceptance Criteria Lengkap
- `AC-MASC-FE-004`: Pada viewport 360px di Ruang Wawancara, maskot `size="sm"` tidak menutupi teks pertanyaan maupun composer.
- [ ] Uji grep codebase: `robot-heads` hanya muncul di `components/mascot/Mascot.tsx`, `visi-react` hanya di `components/mascot/VisiMascot.tsx`.
- [ ] Uji `prefers-reduced-motion: reduce` di Chrome DevTools memicu `paused={true}` pada maskot.
- [ ] Uji `npx tsc --noEmit`, `npm run lint`, dan `npm run build` setelah implementasi modul `MASC`.
