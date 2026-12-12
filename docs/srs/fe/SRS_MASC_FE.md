# SRS MASC — Frontend
**Modul:** Maskot (`MASC`) · **Feature PRD:** F-MASC-01—07 · **Versi:** 1.0
**Implementation Status:** Pending — Stub BE
**SRS BE terkait:** `N/A` (isyarat `delivery.tone` didefinisikan di `docs/srs/be/SRS_INT_BE.md`)
**Sumber kebenaran:** `01_PRD.md` §3.8 & §5, `00_PROJECT_CONTEXT.md` §6, `00_TECH_STACK.md` §2 & §6, `00_CODEBASE.md` §10

---

## 1. Ringkasan dan Layar

Modul `MASC` membungkus pustaka **`robot-heads`** (lisensi MIT) dalam satu komponen terisolasi `components/mascot/Mascot.tsx`. Maskot memberi kehadiran visual bagi AI agent untuk menurunkan rasa tegang pengguna dan menampilkan **status teknis agent**, bukan sebagai penilai kualitas jawaban.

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
  ├─ Offline / Kuota Habis ─────────────────────────→ sleeping (label: "Mode Offline / Contoh")
  ├─ Mic / TTS / Provider Gagal (override semua) ──→ error    (label: "Gangguan koneksi/suara")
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
| Kepala Maskot | `robot-heads` (MIT, React ≥ 18, canvas 2D) | **Hanya boleh di-import** di `components/mascot/Mascot.tsx`. Props: `state`, `color`, `trimColor`, `screenColor`, `size`, `speed`, `paused`, `interactive`. |
| Status & Aksesibilitas | `ui-libbrary/heroui`: `Badge`, `Surface`, `Tooltip` | Pasangkan status visual dengan `Badge` teks & `aria-live="polite"`. |
| Ikon | `ui-libbrary/iconoir` (`iconoir-react`) | `Microphone`, `Sparks`, `WarningTriangle`, `CheckCircle`. |

---

## 3. Functional Requirements

### FR-MASC-FE-001: Wrapper Komponen `robot-heads` Terisolasi (Status: Pending — Stub BE)
- **Feature:** F-MASC-01, F-MASC-07
- **Aturan Keras:** `robot-heads` tidak boleh di-import di file halaman atau komponen lain selain `components/mascot/Mascot.tsx`.
- **Penyelarasan Tema (`DESIGN.md`):** Props warna `color`, `trimColor`, `screenColor` diambil dari token palet proyek (`#2f29a6`, `#eef1f8`, `#1d1b5e`) agar menyatu dengan nuansa dewasa Pipit-inspired (`RK-NEW-01`).
- **Atribusi:** Lisensi MIT `robot-heads` wajib tercantum di `README.md` dan halaman `/privacy` (`SET`).
- **Acceptance:** `AC-MASC-FE-001` — Pencarian `robot-heads` di luar `components/mascot/` menghasilkan `0` kemunculan.

### FR-MASC-FE-002: State Machine Berbasis Kejadian Nyata & Sinkron Audio (Status: Pending — Stub BE)
- **Feature:** F-MASC-02, F-MASC-03, F-MASC-05, F-MASC-06
- **Hook:** `hooks/use-mascot-state.ts`
- **Aturan Pemetaan:**
  - `delivery.tone === 'probing'` → dipetakan ke state `robot-heads` `thinking`.
  - `offline` → dipetakan ke state `robot-heads` `sleeping`.
  - `error` selalu menimpa isyarat `delivery.tone`.
  - Ekspresi ditahan minimal **400 ms** agar tidak berkedip liar saat transisi cepat.
  - **Aturan Non-Menilai:** Di Mode Simulasi, maskot bersikap netral untuk semua kualitas jawaban dan **tidak pernah** menampilkan ekspresi sedih, kecewa, atau marah.
- **Acceptance:** `AC-MASC-FE-002` — Transisi state mulus tanpa flicker; tidak ada ekspresi negatif di mode Simulasi.

### FR-MASC-FE-003: Aksesibilitas & Reduced Motion (Status: Pending — Stub BE)
- **Feature:** F-MASC-04
- **Komponen UI Library:** `Badge`, `Surface`.
- **Aturan:**
  - Status maskot selalu disertai teks status terlihat (mis. `"Mendengarkan"`, `"Sedang berpikir"`, `"Berbicara"`) di dalam `aria-live="polite"`. Maskot tidak pernah menjadi satu-satunya penyampai informasi.
  - Hormati `prefers-reduced-motion`: baca `window.matchMedia("(prefers-reduced-motion: reduce)")` dan set `paused={true}` pada `robot-heads`.
- **Acceptance:** `AC-MASC-FE-003` — Lolos uji `prefers-reduced-motion` dan screen reader membaca perubahan status.

---

## 4. Komponen, Hook & Struktur Folder

```text
components/mascot/
  Mascot.tsx            # Satu-satunya file yang mengimpor robot-heads + ErrorBoundary fallback
hooks/
  use-mascot-state.ts   # State machine + hold timer >= 400ms + mapping state
```

---

## 5. Mapping Error & Fallback
- Jika `<canvas>` atau `robot-heads` gagal render di perangkat lama, `Mascot.tsx` menangkap error lewat fallback bersih berupa avatar status `Surface` + `Badge` teks + ikon `iconoir-react` tanpa memblokir Ruang Wawancara.

---

## 6. Fixture Stub
Dapat diuji langsung di halaman `/contoh` atau playground lokal dengan toggle manual `state` dan `level`.

---

## 7. Edge Cases, Checklist & Open Issues (`[ISI]`)
- **Edge Cases:** Perubahan status beruntun dalam < 400 ms ditahan oleh hold timer; ukuran maskot menyesuaikan viewport (`sm` di mobile 360px agar tidak memakan ruang composer).
- **Checklist Implementasi:**
  - [ ] Verifikasi tampilan 7 state `robot-heads` dan keselarasan warna props di playground sebelum finalisasi (`00_PROJECT_CONTEXT.md` §6).
  - [ ] Pastikan `README.md` dan `/privacy` mencantumkan atribusi MIT `robot-heads`.
  - [ ] Seluruh ikon pendamping berasal dari `iconoir-react`.

---

## 8. Kontrak Props (`components/mascot/Mascot.tsx`) & Copy Keys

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
  /** Audio RMS level ternormalisasi 0..1 dari AnalyserNode */
  level?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}
```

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

---

## 9. Perilaku Responsif & Standardisasi Codebase

| Breakpoint | Perilaku Layout |
|---|---|
| **Mobile (`360–414px`)** | Ukuran `sm` (`72x72 px`) sejajar dengan `Badge` status di header Ruang Wawancara agar tidak memakan tinggi viewport. |
| **Tablet (`768px`)** | Ukuran `md` (`96x96 px`) di atas kartu pertanyaan. |
| **Desktop (`1280px+`)** | Ukuran `lg` (`128x128 px`) di panel kiri/atas Ruang Wawancara dan Landing. |

- **Standardisasi Codebase:** `robot-heads` hanya di-import di `components/mascot/Mascot.tsx`; komponen tidak mengenal nama vendor speech/LLM; `prefers-reduced-motion` wajib mematikan animasi.

---

## 10. Checklist Implementasi & Acceptance Criteria Lengkap
- `AC-MASC-FE-004`: Pada viewport 360px di Ruang Wawancara, maskot `size="sm"` tidak menutupi teks pertanyaan maupun composer.
- [ ] Uji grep codebase: `robot-heads` hanya muncul di `components/mascot/Mascot.tsx`.
- [ ] Uji `prefers-reduced-motion: reduce` di Chrome DevTools memicu `paused={true}` pada maskot.
- [ ] Uji `npx tsc --noEmit`, `npm run lint`, dan `npm run build` setelah implementasi modul `MASC`.
