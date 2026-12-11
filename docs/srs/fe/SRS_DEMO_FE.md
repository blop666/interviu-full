# SRS DEMO — Frontend
**Modul:** Demo dan Juri (`DEMO`) · **Feature PRD:** F-DEMO-01—04 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS BE terkait:** `SRS_DEMO_BE.md`
**Sumber kebenaran:** `01_PRD.md` §3.15, `00_CODEBASE.md` §7–8, `UNIVERSAL_DESIGN_PLAYBOOK.md` §6

---

## 1. Ringkasan dan Layar

Modul `DEMO` menyediakan halaman **Sesi Contoh** (`/contoh`, publik tanpa login) bagi guru, calon pengguna, atau juri saat kuota habis / mode darurat `DEMO_ONLY`, serta **Banner Mode Demo** + tombol reset sandbox ketika pengguna login sebagai `DEMO_JUDGE`.

| Layar | Kode | Rute | Guard Akses |
|---|---|---|---|
| Sesi Contoh Statis | — | `/contoh` | Publik (tanpa login) |
| Banner Mode Demo | — | Global di `(app)/**` | Hanya tampil bila `user.role === 'DEMO_JUDGE'` |

---

## 2. Functional Requirements

### FR-DEMO-FE-001: Halaman Sesi Contoh Interaktif Statis (`/contoh`) (Status: Pending)
- **Feature:** F-DEMO-01
- **Memakai API:** `API-DEMO-001` (`GET /api/demo/sample`) atau Server Component langsung membaca `lib/demo/sample-sessions.ts`
- **Komponen UI Library:** `Tabs` (pilih bahasa `Inggris`, `Jerman`, `Jepang`, serta tab tahap `Pahami` → `Wawancara` → `Laporan & Review`), `Card`, `Badge`, `Alert`, `Button`, `Link`.
- **State:**
  - *Banner Info:* Menjelaskan dengan jujur bahwa ini adalah **Sesi Contoh Statis** tanpa panggilan AI, disertai CTA `"Mulai Latihan Sendiri"` (`/register`).
  - *Success:* Menampilkan seluruh alur nyata InterviU (profil, rencana 6 topik, Jejak Keputusan, 6 pasang tanya-jawab, koreksi terverifikasi, kartu pengucapan).
- **Acceptance:** `AC-DEMO-FE-001` — Halaman `/contoh` dapat dibuka tanpa login dalam < 1 detik dan menampilkan contoh 3 bahasa (`en-US`, `de-DE`, `ja-JP`).

### FR-DEMO-FE-002: Penanda Mode Demo & Tombol Reset Sandbox (Status: Pending)
- **Feature:** F-DEMO-02, F-DEMO-03, F-DEMO-04
- **Memakai API:** `API-DEMO-002` (`POST /api/demo/reset`)
- **Komponen UI Library:** `Alert` / `Surface` banner tipis di atas app shell, `Button`, `AlertDialog` (konfirmasi reset).
- **State:** Menampilkan badge `"Mode Demo Juri (Sandbox)"` + tombol `"Reset Data Demo"` (disabled saat proses, invalidate seluruh cache query user setelah reset sukses).
- **Query/Mutation:** `useResetDemo()` — invalidate `queryKeys` milik user demo dan arahkan ke `/home`.
- **Acceptance:** `AC-DEMO-FE-002` — Banner hanya muncul untuk `DEMO_JUDGE`; reset mengembalikan kondisi sandbox awal.

---

## 3. Komponen, Hook & Struktur Folder

```text
app/(public)/contoh/page.tsx
components/demo/
  SampleSessionViewer.tsx  # Viewer 3 bahasa: Pahami, Ruang, Laporan
  DemoJudgeBanner.tsx      # Banner + tombol Reset Sandbox untuk DEMO_JUDGE
hooks/use-demo.ts          # useSampleSession, useResetDemo
```

---

## 4. Mapping Error → Pesan UI

| Kode Error BE | HTTP | Perilaku & Pesan UI (Bahasa Indonesia) |
|---|---:|---|
| `FORBIDDEN` | 403 | `"Hanya akun demo juri yang dapat mereset sandbox."` |
| `RATE_LIMITED` | 429 | `"Reset sandbox baru saja dilakukan. Tunggu beberapa menit."` |

---

## 5. Fixture Stub (bila BE belum `Done`)
Halaman `/contoh` dapat merender langsung dari `lib/demo/sample-sessions.ts` tanpa bergantung pada DB.

---

## 6. Checklist Implementasi & Open Issues (`[ISI]`)
- [ ] Pastikan teks contoh Jepang di `/contoh` memakai font `Noto Sans JP` dan mudah dibaca.
- [ ] Pastikan `DemoJudgeBanner` tidak menutupi navigasi utama di layar 360px.
- **`[ISI]` TS-05 & TS-06:** Menunggu konfirmasi final HeroUI v3 & `iconoir-react`.
