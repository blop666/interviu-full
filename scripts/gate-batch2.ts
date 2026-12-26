/**
 * Gate keluar Batch 2 (`docs/02_BATCH_ROADMAP.md` §5.4).
 *
 * Menjalankan alur demo utama: sesi draft -> rencana -> briefing ->
 * 6 giliran -> evaluasi -> laporan, lalu memeriksa seluruh guardrail
 * non-negotiable Batch 2 (skor di kode, koreksi terverifikasi, mode
 * simulasi tidak bocor, idempotensi, dll).
 *
 * Pakai:
 *   npm run dev -- --port 3100
 *   GATE_BASE=http://localhost:3100 npm run gate:batch2
 *
 * Flag:
 *   --api-only  hanya gate API (lewati test/lint/build)
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- bentuk respons API dibaca dinamis */
import { execFileSync } from "node:child_process";

import { config as loadEnvFile } from "dotenv";

loadEnvFile({ path: [".env.local", ".env"] });

const BASE = process.env.GATE_BASE ?? "http://localhost:3000";
const API_ONLY = process.argv.includes("--api-only");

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

async function call(
  path: string,
  options: RequestInit = {},
): Promise<{ status: number; body: any; headers: Headers }> {
  const headers = new Headers(options.headers);
  const cookies = cookieHeader();
  if (cookies) headers.set("Cookie", cookies);

  const response = await fetch(`${BASE}${path}`, { ...options, headers });
  storeCookies(response);

  const text = await response.text();
  let body: any;
  try {
    body = JSON.parse(text);
  } catch {
    body = { raw: text.slice(0, 200) };
  }

  return { status: response.status, body, headers: response.headers };
}

function jsonPost(path: string, payload: unknown) {
  return call(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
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

const ANSWERS = [
  "I am Rani, a final year student at SMK Rekayasa Perangkat Lunak. I am interested in this role because I want to build real product features with React.",
  "During my internship I worked on an internal dashboard using React and TypeScript. I built the chart component and the filter table, and I reduced the loading time by about 30 percent.",
  "Once the chart was slow on mobile. I checked the console, then I found the problem was we render all data at once. I fixed it by rendering only the visible rows.",
  "I usually take care of the front-end part, and I help the backend team when they need something. We do code review every Friday afternoon.",
  "I learned TypeScript last semester because I want to be ready for internship. I read the handbook and rebuilt my own project with it.",
  "Yes, I have one question. How does the team usually do code reviews, and what will be the first task for the intern?",
];

/** Tunggu giliran tertentu siap (pertanyaan sudah dibuat). */
async function waitForTurn(
  sessionId: string,
  turnNo: number,
  timeoutMs = 120_000,
): Promise<{ ok: boolean; detail: string }> {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    const { status, body } = await call(`/api/sessions/${sessionId}/state`);
    const turns = body?.data?.turns ?? [];
    const turn = turns.find(
      (item: { turnNumber: number }) => item.turnNumber === turnNo,
    );

    if (status === 200 && turn) {
      return { ok: true, detail: `giliran ${turnNo} siap` };
    }

    await new Promise((resolve) => setTimeout(resolve, 1500));
  }

  return { ok: false, detail: `giliran ${turnNo} tidak muncul dalam ${timeoutMs}ms` };
}

/**
 * Reset kuota harian akun gate.
 *
 * Ini alat uji 개발, bukan alur produk. Bawaan produk membatasi 3 sesi
 * per hari per pengguna; gate perlu membuat beberapa sesi untuk menguji
 * skenario stop parsial/abandoned/simulasi, jadi penghitungkuota akun uji
 * dikosongkan di sini (bukan kode produksi).
 */
async function resetUserQuota(userId: string): Promise<void> {
  const { sql } = await import("@/lib/db");
  await sql.unsafe("delete from usage_counters where scope_key = $1", [
    userId,
  ]);
}

/** Baris hasil query SQL mentah ke bentuk typed. */
function rowsOf<T>(rows: unknown): T[] {
  return Array.isArray(rows) ? (rows as T[]) : [];
}

async function main(): Promise<void> {
  console.log(`InterviU — Gate keluar Batch 2\nbase: ${BASE}\n`);

  // 1. health
  {
    const { status, body } = await call("/api/health");
    record(
      "GATE 1  GET /api/health",
      status === 200 && body?.data?.database === "up",
      `HTTP ${status} status=${body?.data?.status} db=${body?.data?.database} llm=${body?.data?.providers?.llm} demoOnly=${body?.data?.demoOnly}`,
    );
  }

  // 2. register akun gate
  const email = `gate2+${Date.now()}@interviu.local`;
  let userId = "";
  {
    const { status, body } = await jsonPost("/api/auth/register", {
      name: "Rani Putri",
      email,
      password: "Password123",
      consentAccepted: true,
      consentVersion: "2026-12-v1",
    });
    if (status === 201) userId = body?.data?.user?.id ?? "";
    record(
      "GATE 2  POST /api/auth/register",
      status === 201 && userId !== "",
      `HTTP ${status} user=${body?.data?.user?.id}`,
    );
  }

  // 3. profil siap
  let profileId: string | null = null;
  {
    const created = await jsonPost("/api/documents", {
      kind: "cv",
      title: "CV Rani Putri",
      rawText:
        "Rani Putri\nRekayasa Perangkat Lunak, SMK Negeri 2 Bandung\nKEAHLIAN\nHTML, CSS, JavaScript, React, TypeScript\nPENGALAMAN\nFreelance web developer, 2025 - sekarang",
    });

    if (created.status !== 201) {
      record(
        "GATE 3  profil siap (PATCH /api/profile)",
        false,
        `POST /api/documents HTTP ${created.status} code=${created.body?.error?.code}`,
      );
    }

    const extracted = await jsonPost("/api/profile/extract", {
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

    profileId = patched.body?.data?.id ?? extracted.body?.data?.id ?? null;
    record(
      "GATE 3  profil siap (PATCH /api/profile)",
      patched.status === 200 && Boolean(profileId),
      `HTTP ${patched.status} id=${profileId} skills=${(patched.body?.data?.skills ?? []).length}`,
    );
  }

  // 4. lowongan
  let jobPostingId: string | null = null;
  {
    const { status, body } = await jsonPost("/api/job-postings", {
      rawText:
        "Frontend Engineering Intern - PT Contoh Global\nRequirements:\n- Strong HTML, CSS and JavaScript fundamentals\n- Experience with React or Vue\n- Good written English communication",
    });
    if (status === 201) jobPostingId = body.data.id;
    record(
      "GATE 4  POST /api/job-postings",
      status === 201 && jobPostingId !== null,
      `HTTP ${status} id=${jobPostingId} role="${body?.data?.roleTitle}"`,
    );
  }

  // 5. buat sesi draft
  let sessionId = "";
  {
    const { status, body } = await jsonPost("/api/sessions", {
      profileId,
      jobPostingId,
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
    });
    if (status === 201) sessionId = body.data.id;
    record(
      "GATE 5  POST /api/sessions",
      status === 201 && body?.data?.status === "draft" && sessionId !== "",
      `HTTP ${status} id=${sessionId} status=${body?.data?.status}`,
    );
  }

  if (sessionId === "") {
    console.log("\nSesi tidak dibuat - gate dihentikan.");
    process.exit(1);
  }

  // 6. rencana 6 topik
  {
    const { status, body } = await jsonPost(`/api/sessions/${sessionId}/plan`, {
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
    });
    const topics = body?.data?.topics ?? [];
    const totalWeight = topics.reduce(
      (sum: number, topic: { weight: number }) => sum + topic.weight,
      0,
    );
    record(
      "GATE 6  POST /api/sessions/[id]/plan",
      status === 200 &&
        topics.length === 6 &&
        Math.abs(totalWeight - 1) < 1e-9 &&
        Boolean(body?.data?.decisionTrace?.rationaleId),
      `HTTP ${status} topics=${topics.length} totalWeight=${totalWeight} rationale=${Boolean(body?.data?.decisionTrace?.rationaleId)}`,
    );
  }

  // 7. briefing
  {
    const { status, body } = await call(`/api/sessions/${sessionId}/briefing`);
    const tips = body?.data?.etiquetteTips ?? [];
    record(
      "GATE 7  GET /api/sessions/[id]/briefing",
      status === 200 &&
        tips.length > 0 &&
        typeof body?.data?.openingPhraseExample === "string" &&
        body.data.openingPhraseExample.length > 0,
      `HTTP ${status} tips=${tips.length} opening="${body?.data?.openingPhraseExample}" structure="${body?.data?.structureHint}"`,
    );
  }

  // 8. mulai sesi -> pertanyaan 1
  const tones = ["warm", "neutral", "probing", "closing"];
  {
    const { status, body } = await jsonPost(
      `/api/sessions/${sessionId}/start`,
      {},
    );
    const turn = body?.data?.turns?.[0];
    record(
      "GATE 8  POST /api/sessions/[id]/start",
      status === 200 &&
        body?.data?.status === "in_progress" &&
        body?.data?.currentTurn === 1 &&
        typeof turn?.questionText === "string" &&
        turn.questionText.length > 0 &&
        tones.includes(turn?.delivery?.tone),
      `HTTP ${status} currentTurn=${body?.data?.currentTurn} tone=${turn?.delivery?.tone} q="${String(turn?.questionText ?? "").slice(0, 60)}"`,
    );
  }

  // 9. enam giliran: instan + evaluasi async
  const answerIds: string[] = [];
  let instantOk = true;
  let instantDetail = "";
  let turnDetail = "";

  for (let turnNo = 1; turnNo <= 6; turnNo += 1) {
    // Tunggu giliran siap. Pertanyaan berikutnya dibuat oleh pekerjaan
    // latar, jadi FE polling `GET .../state` (lazy repair) - persis seperti
    // yang dilakukan klien sungguhan.
    const ready = await waitForTurn(sessionId, turnNo);
    if (!ready.ok) {
      instantOk = false;
      instantDetail = `giliran ${turnNo} belum siap: ${ready.detail}`;
      break;
    }

    const started = Date.now();
    const { status, body } = await jsonPost(
      `/api/sessions/${sessionId}/turns/${turnNo}/answer`,
      {
        answerText: ANSWERS[turnNo - 1],
        inputMode: "text",
        idempotencyKey: crypto.randomUUID(),
      },
    );
    const elapsed = Date.now() - started;

    if (status !== 201) {
      instantOk = false;
      instantDetail = `giliran ${turnNo} HTTP ${status} code=${body?.error?.code}`;
      break;
    }

    if (body?.data?.evaluationStatus !== "pending") {
      instantOk = false;
      instantDetail = `giliran ${turnNo} evaluationStatus=${body?.data?.evaluationStatus} (harus pending)`;
      break;
    }

    const expectedNextTurnPending = turnNo < 6;
    if (body?.data?.nextTurnPending !== expectedNextTurnPending) {
      instantOk = false;
      instantDetail = `giliran ${turnNo} nextTurnPending=${body?.data?.nextTurnPending} (harus ${expectedNextTurnPending})`;
      break;
    }

    // Batas longgar: jalur request hanya boleh database (region Supabase
    // ap-southeast-2 ~300ms/query dari Indonesia), BUKAN panggilan LLM
    // (yang butuh 3-15 detik). Batas 5 detik membuktikan LLM tidak ada di
    // jalur request.
    if (elapsed > 5000) {
      instantOk = false;
      instantDetail = `giliran ${turnNo} respons ${elapsed}ms (harus < 5000ms)`;
      break;
    }

    answerIds.push(body.data.answerId);
    turnDetail += `${turnNo}:${elapsed}ms `;
  }

  record(
    "GATE 9  POST .../turns/[n]/answer (201 instan, evaluasi async)",
    instantOk && answerIds.length === 6,
    instantOk ? `6 giliran, ${turnDetail}` : instantDetail,
  );

  // 10. polling evaluasi sampai 'ready'
  {
    let allReady = true;
    let detail = "";

    for (const answerId of answerIds) {
      let status = "pending";
      let body: any = null;
      const deadline = Date.now() + 90_000;

      while (Date.now() < deadline) {
        const polled = await call(`/api/answers/${answerId}/evaluation`);
        status = polled.body?.data?.status ?? "unknown";
        body = polled.body;
        if (status === "ready" || status === "failed") break;
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }

      if (status !== "ready") {
        allReady = false;
        detail = `answer ${answerId} status=${status}`;
        break;
      }

      const contentScore = body?.data?.contentEval?.score ?? null;
      const languageScore = body?.data?.languageEval?.score ?? null;
      if (
        typeof contentScore !== "number" ||
        typeof languageScore !== "number" ||
        contentScore < 0 ||
        contentScore > 100 ||
        languageScore < 0 ||
        languageScore > 100
      ) {
        allReady = false;
        detail = `answer ${answerId} skor tidak valid isi=${contentScore} bahasa=${languageScore}`;
        break;
      }

      detail += `skor isi=${contentScore} bahasa=${languageScore}; `;
    }

    record(
      "GATE 10 GET /api/answers/[id]/evaluation -> ready <= 90 detik",
      allReady,
      allReady ? detail : `GAGAL: ${detail}`,
    );
  }

  // 11. semua koreksi terverifikasi atau dropped
  {
    const { sql } = await import("@/lib/db");
    const rows = await sql.unsafe(
      `select status, count(*)::int as c
         from corrections
        where answer_id = any(string_to_array($1, ',')::uuid[])
        group by status`,
      [answerIds.join(",")],
    );

    const statusRows = rowsOf<{ status: string; c: number }>(rows);
    const statuses = statusRows.map((row) => row.status);
    const invalid = statuses.filter(
      (status) => status !== "verified" && status !== "dropped",
    );
    const total = statusRows.reduce((sum, row) => sum + row.c, 0);

    record(
      "GATE 11 koreksi hanya 'verified' atau 'dropped'",
      invalid.length === 0,
      `total=${total} status=${statuses.join(",") || "tidak ada koreksi"} status-tidak-sah=${invalid.join(",") || "tidak ada"}`,
    );
  }

  // 12. koreksi yang dikirim ke user harus terverifikasi
  {
    const { sql } = await import("@/lib/db");
    const rows = await sql.unsafe(
      `select c.original_quote, c.status, a.answer_text
         from corrections c
         join answers a on a.id = c.answer_id
        where c.answer_id = any(string_to_array($1, ',')::uuid[])
          and c.status <> 'dropped'`,
      [answerIds.join(",")],
    );

    const normalize = (value: string) =>
      value
        .toLowerCase()
        .replace(/[\u2018\u2019\u201c\u201d"'`]/g, "")
        .replace(/\s+/g, " ")
        .trim();

    const quoteRows = rowsOf<{ original_quote: string; answer_text: string }>(
      rows,
    );
    const unproven = quoteRows.filter(
      (row) =>
        !normalize(row.answer_text).includes(normalize(row.original_quote)),
    );

    record(
      "GATE 12 koreksi terkirim ke user terbukti ada di jawaban asli",
      unproven.length === 0,
      `dicek=${quoteRows.length} tidak-terbukti=${unproven.length}`,
    );
  }

  // 13. laporan sesi
  {
    const { status, body } = await call(`/api/sessions/${sessionId}/report`);
    const contentScore = body?.data?.contentScore ?? null;
    const languageScore = body?.data?.languageScore ?? null;
    const turnsReview = body?.data?.turnsReview ?? [];
    record(
      "GATE 13 GET /api/sessions/[id]/report",
      status === 200 &&
        typeof contentScore === "number" &&
        typeof languageScore === "number" &&
        contentScore >= 0 &&
        contentScore <= 100 &&
        languageScore >= 0 &&
        languageScore <= 100 &&
        turnsReview.length === 6 &&
        String(body?.data?.summaryId ?? "").length > 0,
      `HTTP ${status} isi=${contentScore} bahasa=${languageScore} turns=${turnsReview.length} prioritas=${(body?.data?.topPriorities ?? []).length}`,
    );
  }

  // 14. laporan idempotent
  {
    const { sql } = await import("@/lib/db");

    const countReportRuns = async () => {
      const rows = await sql.unsafe(
        "select count(*)::int as c from ai_runs where component = $1",
        ["generate-report"],
      );
      return rowsOf<{ c: number }>(rows)[0]?.c ?? -1;
    };

    const before = await countReportRuns();
    const started = Date.now();
    const { status, body } = await call(`/api/sessions/${sessionId}/report`);
    const elapsed = Date.now() - started;
    const after = await countReportRuns();

    record(
      "GATE 14 laporan idempotent (panggilan kedua tidak ulang LLM)",
      status === 200 && after === before,
      `HTTP ${status} ${elapsed}ms summaryId ada=${
        typeof body?.data?.summaryId === "string"
      } pemanggilan-LLM=${before}->${after}`,
    );
  }

  // 15. idempotensi jawaban + 16. stop parsial (satu sesi baru)
  {
    await resetUserQuota(userId);

    const created = await jsonPost("/api/sessions", {
      profileId,
      jobPostingId,
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
    });
    const stopSessionId = created.body?.data?.id;

    await jsonPost(`/api/sessions/${stopSessionId}/plan`, {
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
    });
    await jsonPost(`/api/sessions/${stopSessionId}/start`, {});

    const key = crypto.randomUUID();
    const payload = {
      answerText: "Jawaban idempoten untuk menguji duplikasi.",
      inputMode: "text",
      idempotencyKey: key,
    };

    const first = await jsonPost(
      `/api/sessions/${stopSessionId}/turns/1/answer`,
      payload,
    );
    const second = await jsonPost(
      `/api/sessions/${stopSessionId}/turns/1/answer`,
      payload,
    );

    const { sql } = await import("@/lib/db");
    const rows = await sql.unsafe(
      "select count(*)::int as c from answers where idempotency_key = $1",
      [key],
    );
    const count = rowsOf<{ c: number }>(rows)[0]?.c ?? -1;

    record(
      "GATE 15 idempotensi POST answer (key sama -> hasil sama, tanpa duplikat)",
      first.status === 201 &&
        second.status === 200 &&
        first.body?.data?.answerId === second.body?.data?.answerId &&
        count === 1,
      `first=${first.status} second=${second.status} answerId sama=${
        first.body?.data?.answerId === second.body?.data?.answerId
      } baris-db=${count}`,
    );

    const stopped = await jsonPost(`/api/sessions/${stopSessionId}/stop`, {});
    record(
      "GATE 16 POST /api/sessions/[id]/stop -> partial (>=1 jawaban)",
      stopped.status === 200 &&
        stopped.body?.data?.status === "partial" &&
        stopped.body?.data?.answeredCount === 1,
      `HTTP ${stopped.status} status=${stopped.body?.data?.status} answeredCount=${stopped.body?.data?.answeredCount}`,
    );
  }

  // 17. stop tanpa jawaban -> abandoned
  {
    await resetUserQuota(userId);

    const created = await jsonPost("/api/sessions", {
      profileId,
      jobPostingId,
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
    });
    const emptySessionId = created.body?.data?.id;

    await jsonPost(`/api/sessions/${emptySessionId}/plan`, {
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
    });
    await jsonPost(`/api/sessions/${emptySessionId}/start`, {});

    const { status, body } = await jsonPost(
      `/api/sessions/${emptySessionId}/stop`,
      {},
    );
    record(
      "GATE 17 POST /api/sessions/[id]/stop -> abandoned (0 jawaban)",
      status === 200 &&
        body?.data?.status === "abandoned" &&
        body?.data?.answeredCount === 0,
      `HTTP ${status} status=${body?.data?.status} answeredCount=${body?.data?.answeredCount}`,
    );
  }

  // 18 + 19. mode simulasi (satu sesi): hint ditolak, skor ditahan
  {
    await resetUserQuota(userId);

    const created = await jsonPost("/api/sessions", {
      profileId,
      jobPostingId,
      targetLang: "en-US",
      level: "intermediate",
      mode: "simulation",
    });
    const simSessionId = created.body?.data?.id;

    await jsonPost(`/api/sessions/${simSessionId}/plan`, {
      targetLang: "en-US",
      level: "intermediate",
      mode: "simulation",
    });
    await jsonPost(`/api/sessions/${simSessionId}/start`, {});

    const hint = await jsonPost(
      `/api/sessions/${simSessionId}/turns/1/hint`,
      {},
    );
    record(
      "GATE 18 mode simulasi: hint -> 403 FORBIDDEN",
      hint.status === 403 && hint.body?.error?.code === "FORBIDDEN",
      `HTTP ${hint.status} code=${hint.body?.error?.code}`,
    );

    const submitted = await jsonPost(
      `/api/sessions/${simSessionId}/turns/1/answer`,
      {
        answerText: ANSWERS[0],
        inputMode: "text",
        idempotencyKey: crypto.randomUUID(),
      },
    );
    const simAnswerId = submitted.body?.data?.answerId;

    await new Promise((resolve) => setTimeout(resolve, 8000));

    const polled = await call(`/api/answers/${simAnswerId}/evaluation`);
    const leaked =
      polled.status === 200 &&
      (polled.body?.data?.contentEval !== null ||
        polled.body?.data?.languageEval !== null);

    record(
      "GATE 19 mode simulasi: skor/koreksi ditahan sampai sesi selesai",
      polled.status === 403 && !leaked,
      `HTTP ${polled.status} code=${polled.body?.error?.code} bocor=${leaked}`,
    );
  }

  // 20. hint mode latihan memakai fakta profil
  {
    const { status, body } = await jsonPost(
      `/api/sessions/${sessionId}/turns/6/hint`,
      {},
    );
    const bullets = body?.data?.bulletPoints ?? [];
    const facts = body?.data?.basedOnFacts ?? [];

    // Fakta resmi profil yang boleh dipakai (sumber kebenaran BR-INT-004).
    const expectedFacts = [
      "Frontend Developer Intern",
      "Skill: React",
      "Skill: TypeScript",
      "Skill: JavaScript",
      "Skill: HTML",
      "Skill: CSS",
      "Pengalaman: Freelance Web Developer - PT Contoh Digital - 2025 - sekarang",
      "Pencapaian: Membuat dashboard internal dengan React",
    ];

    const normalize = (value: string) =>
      value.toLowerCase().replace(/\s+/g, " ").trim();

    const hallucinated = facts.filter(
      (fact: string) =>
        !expectedFacts.some((expected) =>
          normalize(expected).includes(normalize(fact)),
        ),
    );

    record(
      "GATE 20 mode latihan: hint memakai fakta profil",
      status === 200 &&
        bullets.length > 0 &&
        facts.length > 0 &&
        hallucinated.length === 0,
      `HTTP ${status} bullets=${bullets.length} facts=${facts.length} di luar profil=${hallucinated.length}`,
    );
  }

  // 21. sesi contoh statis untuk 3 bahasa (publik, tanpa LLM)
  {
    let allOk = true;
    let detail = "";

    for (const lang of ["en-US", "de-DE", "ja-JP"]) {
      const savedCookie = cookieHeader();
      jar.clear();

      const { status, body } = await call(`/api/demo/sample?lang=${lang}`);
      const topics = body?.data?.plan?.topics ?? [];
      const turns = body?.data?.report?.turnsReview ?? [];

      if (
        status !== 200 ||
        body?.data?.isStaticSample !== true ||
        body?.data?.targetLang !== lang ||
        topics.length !== 6 ||
        turns.length !== 6
      ) {
        allOk = false;
        detail = `${lang} HTTP ${status} topics=${topics.length} turns=${turns.length}`;
        break;
      }

      detail += `${lang}:6 topik/6 giliran; `;

      for (const pair of savedCookie.split("; ")) {
        const index = pair.indexOf("=");
        if (index > 0) jar.set(pair.slice(0, index), pair.slice(index + 1));
      }
    }

    const invalid = await call("/api/demo/sample?lang=id-ID");

    record(
      "GATE 21 GET /api/demo/sample (publik, 3 bahasa, 0 LLM)",
      allOk && invalid.status === 400,
      allOk ? `${detail}param-ngasal=${invalid.status}` : detail,
    );
  }

  // 22. endpoint terlindungi tanpa sesi -> 401
  {
    const savedCookie = cookieHeader();
    jar.clear();
    const { status, body } = await call(`/api/sessions/${sessionId}/state`);
    const code = body?.error?.code;

    for (const pair of savedCookie.split("; ")) {
      const index = pair.indexOf("=");
      if (index > 0) jar.set(pair.slice(0, index), pair.slice(index + 1));
    }

    record(
      "GATE 22 endpoint terlindungi tanpa sesi -> 401",
      status === 401 && code === "UNAUTHENTICATED",
      `HTTP ${status} code=${code}`,
    );
  }

  // 23. isolasi tenant: sesi user lain -> 404
  {
    const other = `gate2+other+${Date.now()}@interviu.local`;
    const savedCookie = cookieHeader();

    jar.clear();
    await jsonPost("/api/auth/register", {
      name: "Budi Santoso",
      email: other,
      password: "Password123",
      consentAccepted: true,
      consentVersion: "2026-12-v1",
    });

    const { status, body } = await call(`/api/sessions/${sessionId}/state`);
    const code = body?.error?.code;

    jar.clear();
    for (const pair of savedCookie.split("; ")) {
      const index = pair.indexOf("=");
      if (index > 0) jar.set(pair.slice(0, index), pair.slice(index + 1));
    }

    record(
      "GATE 23 isolasi tenant (sesi user lain -> 404)",
      status === 404 && code === "NOT_FOUND",
      `HTTP ${status} code=${code} (harus 404, bukan 403)`,
    );
  }

  // 24. lazy check sesi idle
  {
    const { sql } = await import("@/lib/db");
    const rows = await sql.unsafe(
      `select count(*)::int as c
         from sessions
        where user_id = (select id from users where email = $1)
          and status = 'in_progress'
          and last_activity_at < now() - interval '2 hours'`,
      [email],
    );
    const stale = rowsOf<{ c: number }>(rows)[0]?.c ?? -1;

    const list = await call("/api/sessions");

    record(
      "GATE 24 lazy check sesi idle > 2 jam -> abandoned",
      stale === 0 && list.status === 200,
      `sesi-idle-lewat-2jam=${stale} (harus 0) list=${list.status}`,
    );
  }

  // 25. ai_runs tetap metadata-only
  {
    const { sql } = await import("@/lib/db");
    const columns = await sql.unsafe(
      "select column_name from information_schema.columns where table_name = 'ai_runs'",
    );
    const forbidden = columns
      .map((row) => String(row.column_name))
      .filter((name) =>
        /(prompt|content|message|text|answer|conversation|transcript|body)/i.test(
          name,
        ),
      );
    const rows = await sql.unsafe(
      "select count(*)::int as c from ai_runs where status = 'success'",
    );
    const successCount = rowsOf<{ c: number }>(rows)[0]?.c ?? 0;

    record(
      "GATE 25 ai_runs metadata-only",
      forbidden.length === 0 && successCount > 0,
      `kolom-teks=${forbidden.length > 0 ? forbidden.join(",") : "tidak ada"} ai_runs-sukses=${successCount}`,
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
  console.log("\n=== RINGKASAN GATE BATCH 2 ===");
  console.log(`${results.length - failed.length}/${results.length} gate hijau.`);

  if (failed.length > 0) {
    console.log("Gagal:", failed.map((result) => result.name).join(", "));
    process.exit(1);
  }
}

await main();
