/**
 * Gate keluar Batch 3 (`docs/02_BATCH_ROADMAP.md` §6.5).
 *
 * Memeriksa jalur suara secara end-to-end:
 * TTS (3 bahasa) -> cache -> validasi -> rate limit -> kuota,
 * STT (WebM/Opus) -> validasi -> penilaian pengucapan yang jujur,
 * penyimpanan audio yang nol, dan **regresi mode teks** (jawaban teks
 * tetap bisa dikirim walau layanan suara gagal).
 *
 * Pakai:
 *   npm run dev -- --port 3100
 *   GATE_BASE=http://localhost:3100 npm run gate:batch3
 *
 * Flag:
 *   --api-only  hanya gate API (lewati test/lint/build)
 *
 * CATATAN: gerbang ini memakai kuota AI & kuota suara. Jalankan dengan
 * akun baru (email memakai stempel waktu) supaya tidak bentrok dengan
 * gate sebelumnya.
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- bentuk respons API dibaca dinamis */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { config as loadEnvFile } from "dotenv";

loadEnvFile({ path: [".env.local", ".env"] });

const BASE = process.env.GATE_BASE ?? "http://localhost:3100";
const API_ONLY = process.argv.includes("--api-only");

const AUDIO_FIXTURE = join(
  process.cwd(),
  "tests",
  "fixtures",
  "sample-speech.webm",
);

type GateResult = { name: string; ok: boolean; detail: string };

const results: GateResult[] = [];

function record(name: string, ok: boolean, detail: string): void {
  results.push({ name, ok, detail });
  console.log(`${ok ? "[PASS]" : "[FAIL]"} ${name}`);
  console.log(`       ${detail}`);
}

const jar = new Map<string, string>();

function cookieHeader(): string {
  return [...jar.entries()].map(([key, value]) => `${key}=${value}`).join("; ");
}

function storeCookies(response: Response): void {
  for (const entry of response.headers.getSetCookie?.() ?? []) {
    const [pair] = entry.split(";");
    const index = pair.indexOf("=");
    if (index === -1) continue;
    jar.set(pair.slice(0, index).trim(), pair.slice(index + 1).trim());
  }
}

/** Simpan salinan cookie jar (dipakai saat berganti akun). */
function snapshotJar(): Map<string, string> {
  return new Map(jar);
}

function restoreJar(snapshot: Map<string, string>): void {
  jar.clear();
  for (const [key, value] of snapshot) {
    jar.set(key, value);
  }
}

async function fetchRaw(
  path: string,
  options: RequestInit = {},
): Promise<{ status: number; bytes: Uint8Array; headers: Headers }> {
  const headers = new Headers(options.headers);
  const cookies = cookieHeader();
  if (cookies) headers.set("Cookie", cookies);

  const response = await fetch(`${BASE}${path}`, { ...options, headers });
  storeCookies(response);
  const bytes = new Uint8Array(await response.arrayBuffer());

  return { status: response.status, bytes, headers: response.headers };
}

async function call(
  path: string,
  options: RequestInit = {},
): Promise<{ status: number; body: any; headers: Headers; bytes: Uint8Array }> {
  const { status, bytes, headers } = await fetchRaw(path, options);
  const text = new TextDecoder().decode(bytes);
  let body: any;
  try {
    body = JSON.parse(text);
  } catch {
    body = { raw: text.slice(0, 200) };
  }
  return { status, body, headers, bytes };
}

function jsonPost(path: string, payload: unknown) {
  return call(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/** MP3 selalu diawali frame sinkron MPEG. */
function looksLikeMp3(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  if (bytes[0] !== 0xff) return false;
  return (bytes[1] & 0xe0) === 0xe0;
}

function rowsOf<T>(rows: unknown): T[] {
  return Array.isArray(rows) ? (rows as T[]) : [];
}

function runNpm(
  script: string,
  extraEnv?: Record<string, string>,
): { ok: boolean; detail: string } {
  const isWindows = process.platform === "win32";
  const npmBin = isWindows ? "npm.cmd" : "npm";

  try {
    execFileSync(
      isWindows ? "cmd.exe" : npmBin,
      isWindows
        ? ["/d", "/s", "/c", `${npmBin} run ${script}`]
        : ["run", script],
      {
        stdio: "pipe",
        encoding: "utf8",
        env: { ...process.env, FORCE_COLOR: "0", ...extraEnv },
      },
    );

    return { ok: true, detail: `npm run ${script} exit 0` };
  } catch (error) {
    const output = `${(error as { stdout?: string }).stdout ?? ""}${
      (error as { stderr?: string }).stderr ?? ""
    }`;
    const tail = output.trim().split(/\r?\n/).slice(-6).join(" | ");
    return { ok: false, detail: `npm run ${script} gagal: ${tail}` };
  }
}

type CounterRow = {
  scope_key: string;
  date_wib: string;
  speech_seconds: number;
};

async function readSpeechCounters(userId: string): Promise<{
  user: number;
  daily: number;
  monthly: number;
}> {
  const { sql } = await import("@/lib/db");
  const rows = await sql.unsafe(
    `select scope_key, date_wib, speech_seconds
       from usage_counters
      where scope_key in ($1, $2, $3)`,
    [userId, "global:speech:daily", "global:speech:monthly"],
  );
  const list = rowsOf<CounterRow>(rows);
  const pick = (key: string): number =>
    list.find((row) => row.scope_key === key)?.speech_seconds ?? 0;
  return {
    user: pick(userId),
    daily: pick("global:speech:daily"),
    monthly: pick("global:speech:monthly"),
  };
}

async function setUserSpeechCounter(
  userId: string,
  seconds: number,
): Promise<void> {
  const { sql } = await import("@/lib/db");
  const { getWibDateKey } = await import("@/lib/time");
  await sql.unsafe(
    `insert into usage_counters
       (id, user_id, scope_key, date_wib, speech_seconds, updated_at)
     values (gen_random_uuid(), $1::uuid, $2, $3, $4::int, now())
     on conflict (scope_key, date_wib)
     do update set speech_seconds = $4::int, updated_at = now()`,
    [userId, userId, getWibDateKey(), seconds],
  );
}

async function resetUserQuota(userId: string): Promise<void> {
  const { sql } = await import("@/lib/db");
  await sql.unsafe("delete from usage_counters where scope_key = $1", [userId]);
}

function audioForm(params: {
  bytes: Uint8Array;
  type: string;
  filename: string;
  sessionId: string;
  turnNo: number;
  targetLang: string;
  assessPronunciation?: boolean;
}): FormData {
  const form = new FormData();
  form.append(
    "audio",
    new Blob([params.bytes as unknown as BlobPart], { type: params.type }),
    params.filename,
  );
  form.append("sessionId", params.sessionId);
  form.append("turnNo", String(params.turnNo));
  form.append("targetLang", params.targetLang);
  form.append(
    "assessPronunciation",
    params.assessPronunciation ? "true" : "false",
  );
  return form;
}

async function main(): Promise<void> {
  console.log(`InterviU — Gate keluar Batch 3\nbase: ${BASE}\n`);

  const audioBytes = new Uint8Array(readFileSync(AUDIO_FIXTURE));

  // ---- siapkan akun + sesi (bukan bagian dari daftar 20 gate) -------
  const email = `gate3+${Date.now()}@interviu.local`;
  let userId = "";
  {
    const { status, body } = await jsonPost("/api/auth/register", {
      name: "Rani Putri",
      email,
      password: "Password123",
      consentAccepted: true,
      consentVersion: "2026-12-v1",
    });
    userId = body?.data?.user?.id ?? "";
    if (status !== 201) {
      record("PERSIAPAN daftar akun gate", false, `HTTP ${status}`);
      process.exit(1);
    }
    // Kuota harian akun uji dikosongkan (alat uji, bukan kode produksi).
    await resetUserQuota(userId);
  }

  // Profil karier (dibutuhkan oleh pembuatan sesi).
  {
    const created = await jsonPost("/api/documents", {
      kind: "cv",
      title: "CV Rani Putri",
      rawText:
        "Rani Putri\nRekayasa Perangkat Lunak, SMK Negeri 2 Bandung\nKEAHLIAN\nHTML, CSS, JavaScript, React, TypeScript\nPENGALAMAN\nFreelance web developer, 2025 - sekarang",
    });
    await jsonPost("/api/profile/extract", {
      documentId: created.body?.data?.id,
    });
    const patched = await call("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        headline: "Frontend Developer Intern",
        summary:
          "Siswi kelas XII SMK Rekayasa Perangkat Lunak dengan pengalaman dashboard React saat PKL.",
        skills: ["React", "TypeScript", "JavaScript", "HTML", "CSS"],
        experiences: [
          {
            role: "Freelance Web Developer",
            organization: "PT Contoh Digital",
            period: "2025 - sekarang",
            highlights: ["Membuat dashboard internal dengan React"],
          },
        ],
        languages: [{ name: "Bahasa Inggris", selfLevel: "Menengah" }],
      }),
    });
    const profileId = patched.body?.data?.id ?? null;

    const session = await jsonPost("/api/sessions", {
      profileId,
      jobPostingId: null,
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
    });
    const sessionId = session.body?.data?.id ?? "";

    await jsonPost(`/api/sessions/${sessionId}/plan`, {
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
    });
    await call(`/api/sessions/${sessionId}/briefing`);
    const started = await jsonPost(`/api/sessions/${sessionId}/start`, {});

    const turn = started.body?.data?.turns?.[0];
    const ready =
      started.status === 200 &&
      started.body?.data?.status === "in_progress" &&
      typeof turn?.questionText === "string";

    if (!ready) {
      record("PERSIAPAN sesi + giliran 1", false, `HTTP ${started.status}`);
      process.exit(1);
    }

    console.log(
      `       sesi=${sessionId} giliran=1 pertanyaan="${String(turn.questionText).slice(0, 60)}"`,
    );

    // Simpan untuk dipakai gate berikutnya.
    (globalThis as Record<string, unknown>).__gate3 = { sessionId };
  }

  const { sessionId } = (globalThis as Record<string, unknown>).__gate3 as {
    sessionId: string;
  };

  // ---- GATE 1: health + status penyedia ------------------------------
  {
    const { status, body } = await call("/api/health");
    const providers = body?.data?.providers ?? {};
    record(
      "GATE 1  GET /api/health (penyedia suara)",
      status === 200 &&
        body?.data?.database === "up" &&
        providers.stt === "configured" &&
        providers.tts === "configured" &&
        providers.pronunciation === "not_configured",
      `HTTP ${status} db=${body?.data?.database} stt=${providers.stt} tts=${providers.tts} pronunciation=${providers.pronunciation} (harus "not_configured" selama Azure kosong)`,
    );
  }

  // ---- GATE 2-4: TTS per bahasa --------------------------------------
  const ttsTexts: Record<string, string> = {
    "en-US": "Tell me about yourself.",
    "de-DE": "Erzählen Sie mir von sich.",
    "ja-JP": "自己紹介をお願いします。",
  };

  for (const [index, lang] of ["en-US", "de-DE", "ja-JP"].entries()) {
    const { status, bytes, headers } = await fetchRaw("/api/speech/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: ttsTexts[lang],
        targetLang: lang,
        purpose: "question",
      }),
    });

    const mp3 = looksLikeMp3(bytes);
    const provider = headers.get("x-speech-provider");
    record(
      `GATE ${index + 2}  POST /api/speech/tts (${lang})`,
      status === 200 &&
        mp3 &&
        bytes.length > 1000 &&
        provider !== null &&
        headers.get("content-type") === "audio/mpeg",
      `HTTP ${status} byte=${bytes.length} mp3=${mp3} content-type=${headers.get("content-type")} provider=${provider} cache=${headers.get("x-speech-cache")}`,
    );
  }

  // ---- GATE 5: teks terlalu panjang ----------------------------------
  {
    const { status, body } = await jsonPost("/api/speech/tts", {
      text: "a".repeat(1201),
      targetLang: "en-US",
      purpose: "question",
    });
    record(
      "GATE 5  POST /api/speech/tts (teks > 1200 karakter)",
      status === 400 && body?.error?.code === "VALIDATION_ERROR",
      `HTTP ${status} code=${body?.error?.code} pesan="${body?.error?.message}"`,
    );
  }

  // ---- GATE 6: tanpa login --------------------------------------------
  {
    const response = await fetch(`${BASE}/api/speech/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: "Hello there.",
        targetLang: "en-US",
        purpose: "question",
      }),
    });
    const body = (await response.json()) as any;
    record(
      "GATE 6  POST /api/speech/tts tanpa login",
      response.status === 401 && body?.error?.code === "UNAUTHENTICATED",
      `HTTP ${response.status} code=${body?.error?.code}`,
    );
  }

  // ---- GATE 7: cache TTS ----------------------------------------------
  {
    const payload = JSON.stringify({
      text: "Cache probe untuk gerbang Batch 3.",
      targetLang: "en-US",
      purpose: "question",
    });
    const first = await fetchRaw("/api/speech/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
    });
    const second = await fetchRaw("/api/speech/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
    });
    record(
      "GATE 7  POST /api/speech/tts (permittedakan identik -> cache HIT)",
      first.headers.get("x-speech-cache") === "MISS" &&
        second.headers.get("x-speech-cache") === "HIT" &&
        second.status === 200 &&
        first.bytes.length === second.bytes.length,
      `pertama=${first.headers.get("x-speech-cache")} kedua=${second.headers.get("x-speech-cache")} byte=${first.bytes.length}/${second.bytes.length}`,
    );
  }

  // ---- GATE 8: STT WebM/Opus ------------------------------------------
  {
    const { status, body } = await call(
      "/api/speech/transcribe",
      {
        method: "POST",
        body: audioForm({
          bytes: audioBytes,
          type: "audio/webm",
          filename: "sample-speech.webm",
          sessionId,
          turnNo: 1,
          targetLang: "en-US",
        }),
      },
    );
    const confidence = body?.data?.confidence ?? 0;
    const transcript = body?.data?.transcript ?? "";
    record(
      "GATE 8  POST /api/speech/transcribe (WebM/Opus)",
      status === 200 &&
        transcript.length > 0 &&
        confidence >= 0.65 &&
        body?.data?.language === "en-US",
      `HTTP ${status} keyakinan=${confidence} transkrip="${transcript.slice(0, 70)}"`,
    );
  }

  // ---- GATE 9: berkas lebih dari 4 MB ---------------------------------
  {
    const big = new Uint8Array(4 * 1024 * 1024 + 1024);
    big.fill(0);
    const { status, body } = await call(
      "/api/speech/transcribe",
      {
        method: "POST",
        body: audioForm({
          bytes: big,
          type: "audio/webm",
          filename: "besar.webm",
          sessionId,
          turnNo: 1,
          targetLang: "en-US",
        }),
      },
    );
    record(
      "GATE 9  POST /api/speech/transcribe (> 4 MB)",
      status === 413 && body?.error?.code === "PAYLOAD_TOO_LARGE",
      `HTTP ${status} code=${body?.error?.code} pesan="${body?.error?.message}"`,
    );
  }

  // ---- GATE 10: MIME type salah ---------------------------------------
  {
    const { status, body } = await call(
      "/api/speech/transcribe",
      {
        method: "POST",
        body: audioForm({
          bytes: new TextEncoder().encode("ini bukan audio"),
          type: "text/plain",
          filename: "jawaban.txt",
          sessionId,
          turnNo: 1,
          targetLang: "en-US",
        }),
      },
    );
    record(
      "GATE 10 POST /api/speech/transcribe (MIME tidak didukung)",
      status === 400 && body?.error?.code === "VALIDATION_ERROR",
      `HTTP ${status} code=${body?.error?.code} pesan="${body?.error?.message}"`,
    );
  }

  // ---- GATE 11: STT tanpa login ---------------------------------------
  {
    const response = await fetch(`${BASE}/api/speech/transcribe`, {
      method: "POST",
      body: audioForm({
        bytes: audioBytes,
        type: "audio/webm",
        filename: "sample-speech.webm",
        sessionId,
        turnNo: 1,
        targetLang: "en-US",
      }),
    });
    const body = (await response.json()) as any;
    record(
      "GATE 11 POST /api/speech/transcribe tanpa login",
      response.status === 401 && body?.error?.code === "UNAUTHENTICATED",
      `HTTP ${response.status} code=${body?.error?.code}`,
    );
  }

  // ---- GATE 12: sesi milik pengguna lain ------------------------------
  {
    // Akun kedua akan menimpa cookie sesi, jadi cookie jar disimpan dulu.
    const jarSnapshot = snapshotJar();
    const otherEmail = `gate3-other+${Date.now()}@interviu.local`;
    const registered = await jsonPost("/api/auth/register", {
      name: "Budi Santoso",
      email: otherEmail,
      password: "Password123",
      consentAccepted: true,
      consentVersion: "2026-12-v1",
    });

    const otherUserId = registered.body?.data?.user?.id ?? "";
    let otherSessionId = "";

    if (otherUserId) {
      await resetUserQuota(otherUserId);
      const document = await jsonPost("/api/documents", {
        kind: "cv",
        title: "CV Budi",
        rawText:
          "Budi Santoso\nSiswa kelas XII SMK, peminat web development.\nKEAHLIAN\nJavaScript, HTML, CSS",
      });
      await jsonPost("/api/profile/extract", {
        documentId: document.body?.data?.id,
      });
      const patched = await call("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline: "Web Developer Intern",
          summary: "Siswa kelas XII yang sedang belajar web development.",
          skills: ["JavaScript", "HTML", "CSS"],
        }),
      });
      const session = await jsonPost("/api/sessions", {
        profileId: patched.body?.data?.id ?? null,
        jobPostingId: null,
        targetLang: "en-US",
        level: "intermediate",
        mode: "practice",
      });
      otherSessionId = session.body?.data?.id ?? "";
    }

    // Kembali ke akun utama sebelum memanggil API terproteksi.
    restoreJar(jarSnapshot);

    let status = 0;
    let code = "";
    if (otherSessionId) {
      const response = await call(
        "/api/speech/transcribe",
        {
          method: "POST",
          body: audioForm({
            bytes: audioBytes,
            type: "audio/webm",
            filename: "sample-speech.webm",
            sessionId: otherSessionId,
            turnNo: 1,
            targetLang: "en-US",
          }),
        },
      );
      status = response.status;
      code = response.body?.error?.code ?? "";
    }

    record(
      "GATE 12 POST /api/speech/transcribe (sesi milik orang lain -> 404)",
      status === 404 && code === "NOT_FOUND",
      `HTTP ${status} code=${code} (harus 404, bukan 403)`,
    );
  }

  // ---- GATE 13: bahasa tanpa penilaian pengucapan ---------------------
  {
    const { status, body } = await call(
      "/api/speech/transcribe",
      {
        method: "POST",
        body: audioForm({
          bytes: audioBytes,
          type: "audio/webm",
          filename: "sample-speech.webm",
          sessionId,
          turnNo: 1,
          targetLang: "de-DE",
          assessPronunciation: true,
        }),
      },
    );
    const pronunciation = body?.data?.pronunciation;
    record(
      "GATE 13 POST /api/speech/transcribe (de-DE -> pengucapan tidak tersedia)",
      status === 200 &&
        pronunciation?.available === false &&
        pronunciation?.prosodyStatus === "not_available" &&
        !("score" in (pronunciation ?? {})),
      `HTTP ${status} available=${pronunciation?.available} prosody=${pronunciation?.prosodyStatus} (harus "not_available", bukan 0)`,
    );
  }

  // ---- GATE 14: en-US tetap jujur -------------------------------------
  {
    const { status, body } = await call(
      "/api/speech/transcribe",
      {
        method: "POST",
        body: audioForm({
          bytes: audioBytes,
          type: "audio/webm",
          filename: "sample-speech.webm",
          sessionId,
          turnNo: 1,
          targetLang: "en-US",
          assessPronunciation: true,
        }),
      },
    );
    const pronunciation = body?.data?.pronunciation;
    record(
      "GATE 14 POST /api/speech/transcribe (en-US -> hasil jujur)",
      status === 200 &&
        pronunciation?.available === false &&
        pronunciation?.prosodyStatus === "not_available",
      `HTTP ${status} available=${pronunciation?.available} prosody=${pronunciation?.prosodyStatus} (Azure belum dikonfigurasi -> harus jujur "not_available")`,
    );
  }

  // ---- GATE 15: media rusak ditolak sebelum provider -------------------
  // Data acak bukan kegagalan provider: validasi container harus menolaknya
  // sebagai input tidak valid, sementara 502 hanya untuk provider yang gagal
  // setelah menerima media yang valid.
  {
    const garbage = new Uint8Array(4096).fill(0x5a);
    const { status, body } = await call(
      "/api/speech/transcribe",
      {
        method: "POST",
        body: audioForm({
          bytes: garbage,
          type: "audio/webm",
          filename: "rusak.webm",
          sessionId,
          turnNo: 1,
          targetLang: "en-US",
        }),
      },
    );
    record(
      "GATE 15 POST /api/speech/transcribe (media rusak -> 400)",
      status === 400 && body?.error?.code === "VALIDATION_ERROR",
      `HTTP ${status} code=${body?.error?.code} pesan="${body?.error?.message}"`,
    );
  }

  // ---- GATE 16: alur teks tetap berjalan ------------------------------
  {
    const { status, body } = await jsonPost(
      `/api/sessions/${sessionId}/turns/1/answer`,
      {
        answerText:
          "I am Rani, a final year student at SMK. I build small web apps with React and I want to learn more about real product engineering.",
        inputMode: "text",
        idempotencyKey: crypto.randomUUID(),
      },
    );
    record(
      "GATE 16 mode teks tetap berjalan setelah layanan suara gagal",
      status === 201 && body?.data?.nextTurnPending === true,
      `HTTP ${status} nextTurnPending=${body?.data?.nextTurnPending} code=${body?.error?.code}`,
    );
  }

  // ---- GATE 17: tidak ada audio tersimpan -----------------------------
  {
    const { sql } = await import("@/lib/db");
    const columns = await sql.unsafe(
      "select table_name, column_name from information_schema.columns where table_schema = 'public'",
    );
    const audioColumns = rowsOf<{ table_name: string; column_name: string }>(
      columns,
    ).filter((row) => /(audio|recording|blob|waveform)/i.test(row.column_name));

    const stored = await sql.unsafe(
      "select count(*)::int as c from pronunciation_results",
    );
    const storedCount = rowsOf<{ c: number }>(stored)[0]?.c ?? -1;

    record(
      "GATE 17 tidak ada audio yang tersimpan",
      audioColumns.length === 0 && storedCount === 0,
      `kolom-audio=${audioColumns.length > 0 ? audioColumns.map((row) => `${row.table_name}.${row.column_name}`).join(",") : "tidak ada"} pronunciation_results=${storedCount}`,
    );
  }

  // ---- GATE 18: penghitung kuota suara naik ---------------------------
  {
    const after = await readSpeechCounters(userId);
    record(
      "GATE 18 penghitung speech_seconds naik (harian + bulanan)",
      after.user > 0 && after.daily > 0 && after.monthly > 0,
      `pengguna=${after.user} global-harian=${after.daily} global-bulanan=${after.monthly}`,
    );
  }

  // ---- GATE 19: kuota habis -> 429 ------------------------------------
  {
    const before = await readSpeechCounters(userId);
    const { env } = await import("@/lib/env");
    await setUserSpeechCounter(userId, env.QUOTA_USER_SPEECH_SECONDS_PER_DAY);

    const { status, body } = await jsonPost("/api/speech/tts", {
      text: `Probe kuota Batch 3 ${Date.now()}`,
      targetLang: "en-US",
      purpose: "question",
    });

    await setUserSpeechCounter(userId, before.user);

    record(
      "GATE 19 kuota suara habis -> 429 QUOTA_EXCEEDED",
      status === 429 && body?.error?.code === "QUOTA_EXCEEDED",
      `HTTP ${status} code=${body?.error?.code} pesan="${body?.error?.message}"`,
    );
  }

  // ---- GATE 20: rate limit -> 429 -------------------------------------
  {
    const payload = JSON.stringify({
      text: "Rate limit probe untuk gerbang Batch 3.",
      targetLang: "en-US",
      purpose: "pronunciation_example",
    });
    let lastStatus = 0;
    let lastCode = "";
    let hits = 0;

    for (let attempt = 1; attempt <= 21; attempt += 1) {
      const response = await fetchRaw("/api/speech/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      });
      lastStatus = response.status;
      if (response.status === 200) hits += 1;
      else {
        const parsed = JSON.parse(new TextDecoder().decode(response.bytes)) as any;
        lastCode = parsed?.error?.code ?? "";
        break;
      }
    }

    record(
      "GATE 20 rate limit TTS -> 429 RATE_LIMITED",
      lastStatus === 429 && lastCode === "RATE_LIMITED" && hits === 20,
      `sukses=${hits} terakhir HTTP ${lastStatus} code=${lastCode} (batas 20 permintaan / 10 menit)`,
    );
  }

  if (!API_ONLY) {
    for (const script of ["test", "lint", "build"]) {
      const outcome = runNpm(
        script,
        script === "build" ? { NEXT_DIST_DIR: ".next-gate" } : undefined,
      );
      record(`GATE ${script}  npm run ${script}`, outcome.ok, outcome.detail);
    }
  }

  const failed = results.filter((result) => !result.ok);
  console.log("\n=== RINGKASAN GATE BATCH 3 ===");
  console.log(`${results.length - failed.length}/${results.length} gate hijau.`);

  if (failed.length > 0) {
    console.log("Gagal:", failed.map((result) => result.name).join(", "));
    process.exit(1);
  }
}

await main();
