<!-- ORIENTASI-PROYEK: di luar marker Next.js, jangan dihapus -->

# InterviU — Orientasi untuk AI Agent

Web app latihan wawancara kerja berbahasa Inggris/Jerman/Jepang untuk siswa SMK
dan lulusan baru Indonesia (Web Design & Development Competition, IDN
International Festival 2026). Backend Next.js 16 App Router + PostgreSQL
Supabase, satu pintu LLM, skor dihitung di kode.

## Baca ini dulu (jangan berasumsi isi dokumen)

1. `docs/03_RUNBOOK.md` — **run book**: status batch, cara jalan, cara gate, gotcha.
2. `docs/EXECUTION_LOG.md` — entri `EXEC-001`…`EXEC-015`: keputusan + alasan + bukti.
3. `docs/EXECUTION_LOG_FE.md` — entri `FE-EXEC-001`…: log sisi FE (terpisah dari log BE).
4. `docs/00_SRS_INDEX.md` §5 — registri wiring 44 API ID + status `Verified`.
5. `docs/srs/be/<MODUL>_BE.md` — kontrak endpoint modul yang sedang dikerjakan.
6. `docs/02_BATCH_ROADMAP.md` — urutan batch + gate keluar per batch.
7. `docs/00_CODEBASE.md` — standar kode, kontrak API, jebakan driver DB.
8. `docs/00_TECH_STACK.md` — TS-01…TS-13 + tabel environment variable.
9. `docs/04_BATCH3_PLAN.md` — rencana Batch 3 + keputusan terkunci (K-1…K-4).
10. `docs/05_BATCH4_PLAN.md` — rencana Batch 4 + keputusan terkunci (K-5…K-11).

Aturan `AI_RULES.md` §1 tetap berlaku: kalau ada yang tidak terbaca, laporkan
ke user — jangan menebak.

## Status saat ini (27 Des 2026)

| Batch | Status | Bukti |
|---|---|---|
| 1 — Fondasi (OPS, AUTH, DOC, PROF, JOB) | **LULUS** | gate 26/26 (`EXEC-007`) |
| 2 — Alur demo utama (PLAN, INT, EVAL, REP, DEMO) | **LULUS** | gate 28/28 (`EXEC-008`) |
| 3 — Suara & maskot (SPCH) | **LULUS** (bagian BE) | gate 23/23 (`EXEC-010`) |
| 4 — Retensi & polesan (HOME, SET, CAR) | **LULUS** (bagian BE) | gate 26/26 (`EXEC-011`) |
| Merge FE+BE jadi monorepo | **LULUS** | typecheck/lint/test/build hijau (`EXEC-015`) |

| Snapshot UX terbaru | **LULUS** | commit `7cac753`: motion seluruh section landing, feedback loading CV, dan status analisis Room tanpa overlap |

Commit historis: Batch 1 = `cffec6b`, Batch 2 = `3d918bd`, Batch 3 = `8edb678`,
Batch 4 = `c10619c`, merge monorepo di `feat/monorepo-merge`.

Snapshot kerja terbaru: `7cac753` (`main` = `origin/main`). Validasi terakhir:
typecheck pass, lint pass, 35 test files / 291 tests pass. Dokumentasi status
terbaru ada di `docs/03_RUNBOOK.md`, `docs/00_SRS_INDEX.md`, dan
`docs/EXECUTION_LOG_FE.md`.

**Monorepo (K-MONO-01):** FE dan BE satu repo dan satu aplikasi Next.js di
root. `types/` = satu sumber kebenaran DTO; FE adapting ke kontrak BE, bukan
membuat tipe duplikat. Remote: `origin` = `blop666/interviu-full` (aktif),
`upstream` = `gloomsgluyy/interviu` (read only).

## Perintah yang sering dipakai

```bash
npm run dev -- --port 3100                                  # dev server
npm run typecheck && npm run lint && npm run test            # wajib hijau
GATE_BASE=http://localhost:3100 npm run gate:batch2          # gate penuh (~6-8 menit)
GATE_BASE=http://localhost:3100 npm run gate:batch2 -- --api-only
npm run speech:smoke                                          # pre-flight suara (~10 detik)
GATE_BASE=http://localhost:3100 npm run gate:batch3           # gate suara Batch 3
GATE_BASE=http://localhost:3100 npm run gate:batch3 -- --api-only
GATE_BASE=http://localhost:3100 npm run gate:batch4           # gate retensi & privasi Batch 4
GATE_BASE=http://localhost:3100 npm run gate:batch4 -- --api-only
```

Timeout shell untuk gate minimal **1.500.000 ms**. Gate memakai user baru
setiap run (kuota 3 sesi/hari + 40 panggilan AI/hari per user). Gate Batch 4
sekali saja memanggil LLM (saran karier).

## Larangan yang tidak bisa ditawar

- Skor **tidak pernah** berasal dari LLM (hitung di `lib/scoring/`).
- Koreksi **tidak pernah** dikirim tanpa verifikasi kutipan ke teks jawaban asli.
- Prompt evaluator **dilarang** menilai usia, gender, suku, aksen, atau sifat.
- Query wajib di-scope `user_id`; sumber daya user lain -> **404**, bukan 403.
- `ai_runs` metadata saja. Teks saja yang disimpan. Tidak ada kolom audio/berkas.
- Tidak ada rahasia di sisi client; tidak ada prefix `NEXT_PUBLIC_` untuk rahasia.
- Nama environment variable **tidak boleh** berubah tanpa update
  `docs/00_TECH_STACK.md` + entri `EXECUTION_LOG`.
- `tes-api/` bukan bagian dari repo ini — jangan disentuh, jangan di-ignore.

<!-- /ORIENTASI-PROYEK -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

