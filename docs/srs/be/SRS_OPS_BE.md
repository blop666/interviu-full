# SRS OPS — Backend
**Modul:** Operasional (`OPS`) · **Feature PRD:** F-OPS-01—07 · **Versi:** 1.0
**Implementation Status:** Pending
**SRS FE terkait:** `N/A` (tidak ada layar FE khusus; status kuota ditampilkan di `HOME`, status error di `SYS`)
**Sumber kebenaran:** `01_PRD.md` §3.16, `00_PROJECT_CONTEXT.md` §6, `00_TECH_STACK.md` §4 & §8, `00_CODEBASE.md` §4 & §9

---

## 1. Ringkasan dan Alur (`WF-OPS-001`)

Modul `OPS` menyediakan fondasi operasional lintas seluruh modul:
1. Validasi environment variable fail-fast saat startup (`lib/env.ts`).
2. Gerbang satu pintu pemanggilan AI (`lib/providers/llm/*`) beserta pencatatan telemetri ke tabel `ai_runs` **tanpa menyimpan isi percakapan, CV, atau jawaban** (`F-OPS-01`).
3. Penegakan kuota harian per pengguna (zona waktu **WIB / Asia/Jakarta**) dan batas token global harian (`F-OPS-02`, `BR-15`).
4. Endpoint health check (`/api/health`) dan skrip CLI `llm:smoke` (`F-OPS-03`).
5. Pencatatan `audit_events` untuk event kritis (`F-OPS-05`) dan pemantauan estimasi biaya speech (`F-OPS-07`).

```text
Request AI (modul lain)
  → cek flag DEMO_ONLY & env
  → cek kuota pengguna (usage_counters WIB: 3 sesi/hari, 40 AI call/hari) & batas global
  → bila habis → return 429 QUOTA_EXCEEDED
  → panggil adapter lib/providers/llm (timeout + retry 1x bila schema invalid)
  → catat ai_runs (component, model, tokens_in, tokens_out, latency_ms, status, error_code)
  → inkremen usage_counters secara atomik
  → kembalikan hasil ternormalisasi
```

---

## 2. Business Rules

### BR-OPS-001: Kuota Harian Pengguna & Batas Global *(ex BR-15)*
- Setiap pengguna (`LEARNER`) dibatasi maksimal **3 sesi baru/hari** dan **40 pemanggilan AI/hari**, direset pada **00:00 WIB (`Asia/Jakarta`)**.
- Nilai default dikonfigurasi lewat `QUOTA_SESSIONS_PER_DAY=3` dan `QUOTA_AI_CALLS_PER_DAY=40`.
- Batas token global harian (`QUOTA_GLOBAL_TOKENS_PER_DAY`) mencegah lonjakan biaya API; jika terlampaui, sistem mengembalikan `QUOTA_EXCEEDED` (HTTP 429) dan FE menawarkan Sesi Contoh (`/contoh`).

### BR-OPS-002: Kredensial Hanya di Server *(ex BR-24)*
- Seluruh API key (`LLM_API_KEY`, `AZURE_SPEECH_KEY`, `ELEVENLABS_API_KEY`, `AUTH_SECRET`, `DATABASE_URL`) wajib dibaca dari `lib/env.ts` di server. Dilarang keras menggunakan prefix `NEXT_PUBLIC_`.

### BR-OPS-003: Privasi Log AI (`ai_runs`)
- Tabel `ai_runs` hanya mencatat metadata operasional: `id`, `user_id` (opsional/hashed atau FK), `session_id` (opsional), `component`, `provider`, `model`, `tokens_in`, `tokens_out`, `latency_ms`, `status`, `error_code`, `created_at`.
- **Dilarang keras** mencatat isi CV, teks lowongan, prompt user, transkrip, atau jawaban ke `ai_runs` maupun stdout log.

### BR-OPS-004: Gerbang Satu Pintu & Adapter Provider *(ex BR-23)*
- Tidak ada modul domain atau Route Handler yang boleh memanggil SDK/HTTP vendor secara langsung. Semua panggilan LLM wajib lewat `lib/providers/llm/gateway.ts`.

### BR-OPS-005: Mode Darurat `DEMO_ONLY`
- Jika environment `DEMO_ONLY=true`, seluruh endpoint AI non-demo mengembalikan `503` / `502 PROVIDER_UNAVAILABLE` dengan pesan aman agar FE mengarahkan juri ke Sesi Contoh statis (`/contoh`).

---

## 3. Validation Rules

### VR-OPS-001: Startup Environment Validation (`lib/env.ts`)
- Validasi dijalankan saat module load server. Variabel wajib: `DATABASE_URL`, `AUTH_SECRET`, `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL_PRIMARY`.
- Variabel speech (`AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, `ELEVENLABS_API_KEY`) wajib jika `SPEECH_ENABLED=true`, atau memicu mode degradasi teks jika kosong.

### VR-OPS-002: Batas Parameter Query Usage
- Parameter `days` pada `GET /api/usage` hanya menerima integer `1..30` (default `7`).

---

## 4. API

### API-OPS-001: Health Check Aplikasi & Provider
- **Method dan route:** `GET /api/health`
- **Auth/Role/Ownership:** Publik (tanpa auth); tidak membocorkan detail internal/secret.
- **Request:** Tidak ada params/query/body.
- **Response (`200 OK`):**
```json
{
  "data": {
    "status": "ok",
    "database": "up",
    "demoOnly": false,
    "providers": {
      "llm": "configured",
      "stt": "configured",
      "tts": "configured"
    },
    "timestamp": "2026-12-11T12:00:00.000Z"
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Response (`503 Service Unavailable` — DB mati):**
```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Layanan sedang tidak tersedia sementara.",
    "requestId": "req_01J..."
  }
}
```
- **Idempotency/Rate limit/Timeout:** Timeout DB ping 2.000 ms; rate limit 60 req/menit per IP.

### API-OPS-002: Ringkasan Kuota Pengguna Saat Ini
- **Method dan route:** `GET /api/usage`
- **Auth/Role/Ownership:** Wajib login (`LEARNER`, `DEMO_JUDGE`); scope `user_id = authorizedUserId`.
- **Request:** Query opsional `?days=1` (`1..30`).
- **Response (`200 OK`):**
```json
{
  "data": {
    "dateWib": "2026-12-11",
    "sessionsUsed": 1,
    "sessionsLimit": 3,
    "aiCallsUsed": 12,
    "aiCallsLimit": 40,
    "demoOnly": false
  },
  "meta": { "requestId": "req_01J..." }
}
```
- **Error mapping:** `401 UNAUTHENTICATED`, `400 VALIDATION_ERROR` (jika `days` di luar `1..30`), `500 INTERNAL_ERROR`.
- **Rate limit:** 30 req/menit per `user_id`.

---

## 5. Functional Requirements

### FR-OPS-BE-001: Validasi Env & Konfigurasi Terpusat (Status: Pending)
- **Feature:** F-OPS-06
- **Deskripsi:** Buat `lib/env.ts` dan `.env.example` tanpa nilai. Kegagalan variabel wajib menghentikan startup dengan pesan nama variabel yang hilang (tanpa mencetak nilai).
- **Acceptance:** `AC-OPS-BE-001` — Aplikasi gagal cepat bila `DATABASE_URL` atau `LLM_API_KEY` kosong; tidak ada variabel rahasia di client bundle.

### FR-OPS-BE-002: Gerbang LLM & Log `ai_runs` Tanpa Isi (Status: Pending)
- **Feature:** F-OPS-01
- **Implements:** Internal gateway `lib/providers/llm/gateway.ts`
- **Deskripsi:** Setiap panggilan LLM mencatat baris ke `ai_runs` (model, token, latency, status, error_code) dan memvalidasi JSON output terhadap skema; jika gagal validasi, ulang 1x sebelum melempar `EVALUATION_INVALID_OUTPUT`.
- **Acceptance:** `AC-OPS-BE-002` — Setiap call LLM menghasilkan tepat 1 baris `ai_runs` per percobaan tanpa kolom teks CV/jawaban.

### FR-OPS-BE-003: Penegakan Kuota Harian WIB & Batas Global (Status: Pending)
- **Feature:** F-OPS-02 · **Implements:** `API-OPS-002` + helper `consumeQuota()`
- **Deskripsi:** Cek dan inkremen `usage_counters` berdasarkan tanggal `Asia/Jakarta` dalam transaksi atomik (`UPDATE ... WHERE count < limit`).
- **Acceptance:** `AC-OPS-BE-003` — Request ke-4 untuk sesi baru atau ke-41 untuk AI call pada hari WIB yang sama ditolak dengan `429 QUOTA_EXCEEDED`.

### FR-OPS-BE-004: Health Check & Skrip `llm:smoke` (Status: Pending)
- **Feature:** F-OPS-03 · **Implements:** `API-OPS-001` + `scripts/llm-smoke.ts`
- **Deskripsi:** `GET /api/health` mengecek koneksi DB dan status konfigurasi provider; `npm run llm:smoke` menguji prompt JSON minimal ke `LLM_MODEL_PRIMARY` dan `LLM_MODEL_FALLBACK`.
- **Acceptance:** `AC-OPS-BE-004` — `GET /api/health` mengembalikan 200 dalam < 500 ms; `llm:smoke` memverifikasi JSON valid.

### FR-OPS-BE-005: Golden Set & Audit Event Kritis (Status: Pending)
- **Feature:** F-OPS-04, F-OPS-05, F-OPS-07
- **Deskripsi:** Helper `recordAuditEvent()` mencatat event kritis (`consent.granted`, `account.deleted`, `auth.login_failed`, `demo.reset`) ke `audit_events`; struktur fixture golden set (`scripts/golden-set/*.json`) disiapkan untuk `en-US`, `de-DE`, `ja-JP`.
- **Acceptance:** `AC-OPS-BE-005` — Event kritis tercatat immutable di `audit_events` tanpa payload sensitif.

---

## 6. Data Model dan Migrasi

Lokasi schema: `lib/db/schema.ts` (Drizzle ORM + PostgreSQL).

| Tabel | Kolom Utama | Index & Constraint |
|---|---|---|
| `usage_counters` | `id` (uuid PK), `user_id` (uuid FK → `users.id` ON DELETE CASCADE), `date_wib` (`varchar(10)`), `sessions_count` (int default 0), `ai_calls_count` (int default 0), `speech_seconds` (int default 0), `updated_at` (timestamptz) | Unique index `(user_id, date_wib)` |
| `ai_runs` | `id` (uuid PK), `user_id` (uuid FK nullable ON DELETE SET NULL), `session_id` (uuid nullable), `component` (`varchar(40)`), `provider` (`varchar(30)`), `model` (`varchar(80)`), `tokens_in` (int), `tokens_out` (int), `latency_ms` (int), `status` (`varchar(20)`), `error_code` (`varchar(50)` nullable), `created_at` (timestamptz) | Index `(created_at)`, `(component, status)` |
| `audit_events` | `id` (uuid PK), `actor_id` (uuid nullable), `action` (`varchar(60)`), `resource_type` (`varchar(40)`), `resource_id` (`varchar(64)` nullable), `metadata_json` (jsonb — redacted), `created_at` (timestamptz) | Index `(actor_id, created_at)`, `(action, created_at)` |

---

## 7. Struktur Folder & Standardisasi Codebase

```text
app/api/health/route.ts
app/api/usage/route.ts
lib/env.ts
lib/http.ts                 # ok(), fail(), requestId generator
lib/quota/usage.ts          # checkAndConsumeQuota(), getUsageSummary()
lib/audit/logger.ts         # recordAuditEvent()
lib/providers/llm/
  types.ts                  # LLMProvider interface
  gateway.ts                # single entry point + ai_runs logging + retry 1x
  stub.ts                   # stub untuk test/dev offline
scripts/llm-smoke.ts
```

---

## 8. Open Issues dan `[ISI]`
1. **`[ISI]` TS-04 (LLM Provider & Model):** Endpoint gateway (xKiro / OpenAI-compatible / Gemini), `LLM_MODEL_PRIMARY`, dan `LLM_MODEL_FALLBACK` belum diverifikasi.
2. **`[ISI]` `QUOTA_GLOBAL_TOKENS_PER_DAY`:** Angka batas token global harian menunggu konfirmasi kuota API tim.
3. **`[ISI]` Golden Set (F-OPS-04):** Ambang skor kelulusan kualitas evaluasi untuk `de-DE` dan `ja-JP` belum ditetapkan.
