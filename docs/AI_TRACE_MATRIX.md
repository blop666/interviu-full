# Matriks AI Trace InterviU

Dokumen ini mencatat bentuk blok aktivitas AI yang dipakai per konteks produk.
Strukturnya mengikuti pola Spectrum AI blocks; warna, bahasa, dan data yang
ditampilkan mengikuti token InterviU. Trace yang tampil adalah status operasi
yang aman untuk pengguna, bukan chain-of-thought tersembunyi.

| Konteks | Komponen | Varian Spectrum | Data dinamis |
|---|---|---|---|
| Unggah / ekstrak CV | `CvUploadPanel` | `loading-state` / Drive | jenis input dan tahap ekstraksi |
| Ekstraksi profil | `setup/page.tsx` | `reasoning-trace` / Steps | tahap mengenali pengalaman, pendidikan, profil |
| Analisis lowongan | `JobInputPanel` | `agent-steps` | sumber lowongan dan langkah pembacaan |
| Susun rencana wawancara | `SessionPlanBuilder` | `agent-plan` / Compact | tahap pencocokan profil, bahasa, dan topik |
| Persiapan ruang | `briefing/[sessionId]` | `reasoning-trace` / Steps | tahap konteks sesi dan pertanyaan |
| Analisis / advance jawaban | `room/[sessionId]` | status tracker | status pemrosesan dan giliran berikutnya |
| Penyusunan laporan | `ReportDashboardView` | status tracker | evaluasi jawaban sebelum laporan tampil |
| Arah karier | `career/page.tsx` | `loading-state` / Orbit + trace | jumlah skill/pengalaman dan jumlah posisi |

## Sumber trace

1. **Tanpa panggilan AI tambahan:** pipeline memakai tahap nyata yang sudah
   diketahui UI, seperti sumber input, jumlah tahap, jumlah skill/pengalaman,
   dan jumlah jawaban.
2. **Hasil karier:** hasil disimpan server-side dalam `career_suggestions`.
   UI tidak mengulang panggilan LLM saat navigasi; panggilan baru hanya terjadi
   pada generate awal jika belum ada hasil atau saat pengguna memilih
   **Susun Ulang Saran**.
3. Trace tidak menampilkan isi prompt, penalaran internal model, atau klaim
   baru yang tidak berasal dari profil pengguna.

## Catatan implementasi

- Registry konteks berada di `lib/ai-trace.ts`.
- Blok visual bersama berada di `components/ui/spectrum-ai-blocks.tsx`.
- Pipeline lama tetap dipakai sebagai fallback tracker agar gating completion
  tidak berubah.
