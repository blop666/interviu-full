/**
 * Gate keluar Batch 4 (`docs/02_BATCH_ROADMAP.md` §7, `docs/05_BATCH4_PLAN.md` §7).
 *
 * Memeriksa fondasi retensi & privasi secara end-to-end:
 * ringkasan beranda, riwayat sesi dengan cursor pagination, penghapusan
 * sesi (cascade), pengaturan akun, pencabutan persetujuan, hard delete
 * akun, ekspor data, dan saran karier dari CV.
 *
 * Pakai:
 *   npm run dev -- --port 3100
 *   GATE_BASE=http://localhost:3100 npm run gate:batch4
 *
 * Flag:
 *   --api-only  hanya gate API (lewati test/lint/build)
 *
 * CATATAN: gerbang ini memakai kuota AI (saran karier). Jalankan dengan
 * akun baru (email memakai stempel waktu) supaya tidak bentrok dengan
 * gate sebelumnya.
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- bentuk respons API dibaca dinamis */
import { execFileSync } from "node:child_process";

import { config as loadEnvFile } from "dotenv";

loadEnvFile({ path: [".env.local", ".env"] });

const BASE = process.env.GATE_BASE ?? "http://localhost:3100";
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

function snapshotJar(): Map<string, string> {
  return new Map(jar);
}

function restoreJar(snapshot: Map<string, string>): void {
  jar.clear();
  for (const [key, value] of snapshot) {
    jar.set(key, value);
  }
}

async function call(
  path: string,
  options: RequestInit = {},
): Promise<{ status: number; body: any; headers: Headers; text: string }> {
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

  return { status: response.status, body, headers: response.headers, text };
}

function jsonPost(path: string, payload: unknown) {
  return call(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

function jsonPatch(path: string, payload: unknown) {
  return call(path, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

function jsonDelete(path: string, payload: unknown) {
  return call(path, {
    method: "DELETE",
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

function rowsOf<T>(rows: unknown): T[] {
  return Array.isArray(rows) ? (rows as T[]) : [];
}

async function sqlRows<T>(query: string, params: unknown[]): Promise<T[]> {
  const { sql } = await import("@/lib/db");
  const rows = await sql.unsafe(query, params as never[]);
  return rowsOf<T>(rows);
}

async function countRows(query: string, params: unknown[]): Promise<number> {
  const rows = await sqlRows<{ c: number }>(query, params);
  return rows[0]?.c ?? -1;
}

async function resetUserQuota(userId: string): Promise<void> {
  await sqlRows("delete from usage_counters where scope_key = $1", [userId]);
}

/**
 * Pendaftaran dibatasi 10 permintaan / 15 menit per IP
 * (`app/api/auth/register/route.ts`). Gate mendaftarkan 2 akun per run
 * dan sering dijalankan berkali-kali, jadi bucket pendaftaran yang
 * dipakai gate dibersihkan lebih dulu - supaya gate tidak gagal bukan
 * karena alasan yang tidak berkaitan dengan Batch 4.
 */
async function resetRegisterRateLimit(): Promise<void> {
  await sqlRows(
    "delete from rate_limit_buckets where bucket_key like 'auth:register:%'",
    [],
  );
}

/**
 * Tanam baris turunan sesi secara langsung di database.
 *
 * Gate butuh memastikan cascade `DELETE /api/sessions/:id` benar-benar
 * menghapus semua turunan. Menyelesaikan satu wawancara penuh memakai 6
 * giliran + banyak kuota AI; untuk gate cascade cukup satu baris per
 * tabel, jadi data turunan ditanam langsung (alat uji, bukan kode produksi).
 */
async function seedSessionChildren(params: {
  userId: string;
  sessionId: string;
}): Promise<{
  turnId: string;
  answerId: string;
  evaluationId: string;
  correctionId: string;
  pronunciationId: string;
  reportId: string;
}> {
  const turnRows = await sqlRows<{ id: string }>(
    `insert into turns (id, session_id, turn_number, topic_title, topic_weight, question_text, created_at)
     values (gen_random_uuid(), $1::uuid, 1, 'Perkenalan diri', 0.1000, 'Tell me about yourself.', now())
     returning id`,
    [params.sessionId],
  );

  const turnId = turnRows[0]?.id ?? "";

  const answerRows = await sqlRows<{ id: string }>(
    `insert into answers (id, session_id, turn_id, user_id, answer_text, char_count, input_mode, idempotency_key, created_at, updated_at)
     values (gen_random_uuid(), $1::uuid, $2::uuid, $3::uuid, 'I am a final year student at SMK.', 39, 'text', $4, now(), now())
     returning id`,
    [params.sessionId, turnId, params.userId, `gate4-${params.sessionId}`],
  );

  const answerId = answerRows[0]?.id ?? "";

  const evaluationRows = await sqlRows<{ id: string }>(
    `insert into evaluations (id, answer_id, session_id, status, content_score, content_aspects_json, content_feedback, language_score, language_aspects_json, model, created_at, updated_at)
     values (gen_random_uuid(), $1::uuid, $2::uuid, 'completed', 70, '{"impact":70}'::jsonb, 'Bagus.', 65, '{"grammar":65}'::jsonb, 'gate-fixture', now(), now())
     returning id`,
    [answerId, params.sessionId],
  );

  const evaluationId = evaluationRows[0]?.id ?? "";

  const correctionRows = await sqlRows<{ id: string }>(
    `insert into corrections (id, evaluation_id, answer_id, category, original_quote, suggested_fix, explanation_id, status, created_at, updated_at)
     values (gen_random_uuid(), $1::uuid, $2::uuid, 'grammar', 'I am a final year student at SMK.', 'I am a final-year student at SMK.', 'Fix kata depan.', 'kept', now(), now())
     returning id`,
    [evaluationId, answerId],
  );

  const pronunciationRows = await sqlRows<{ id: string }>(
    `insert into pronunciation_results (id, answer_id, session_id, user_id, turn_number, provider, locale, target_lang, overall_score, accuracy_score, fluency_score, completeness_score, prosody_score, words_json, status, prosody_status, created_at)
     values (gen_random_uuid(), $1::uuid, $2::uuid, $3::uuid, 1, 'gate-fixture', 'en-US', 'en-US', 80.00, 80.00, 80.00, 80.00, null, '[]'::jsonb, 'completed', 'not_available', now())
     returning id`,
    [answerId, params.sessionId, params.userId],
  );

  const reportRows = await sqlRows<{ id: string }>(
    `insert into reports (id, session_id, user_id, is_partial, content_score, language_score, overall_score, summary_id, top_priorities_json, decision_trace, created_at, updated_at)
     values (gen_random_uuid(), $1::uuid, $2::uuid, false, 70, 65, 67.50, 'Ringkasan gerbang.', '["grammar"]'::jsonb, '{"turnsEvaluated":1}'::jsonb, now(), now())
     returning id`,
    [params.sessionId, params.userId],
  );

  return {
    turnId,
    answerId,
    evaluationId,
    correctionId: correctionRows[0]?.id ?? "",
    pronunciationId: pronunciationRows[0]?.id ?? "",
    reportId: reportRows[0]?.id ?? "",
  };
}

async function main(): Promise<void> {
  console.log(`InterviU — Gate keluar Batch 4\nbase: ${BASE}\n`);

  // ---- PERSIAPAN: akun utama, profil, dua sesi -----------------------
  const email = `gate4+${Date.now()}@interviu.local`;
  let userId = "";
  let profileId = "";
  let sessionA = "";
  let sessionB = "";
  let children = {
    turnId: "",
    answerId: "",
    evaluationId: "",
    correctionId: "",
    pronunciationId: "",
    reportId: "",
  };

  await resetRegisterRateLimit();

  {
    const { status, body } = await jsonPost("/api/auth/register", {
      name: "Rani Putri",
      email,
      password: "Password123",
      consentAccepted: true,
      consentVersion: "2026-12-v1",
    });

    userId = body?.data?.user?.id ?? "";
    if (status !== 201 || !userId) {
      record("PERSIAPAN daftar akun gate", false, `HTTP ${status}`);
      process.exit(1);
    }

    await resetUserQuota(userId);

    const created = await jsonPost("/api/documents", {
      kind: "cv",
      title: "CV Rani Putri",
      rawText:
        "Rani Putri\nRekayasa Perangkat Lunak, SMK Negeri 2 Bandung\nKEAHLIAN\nHTML, CSS, JavaScript, React, TypeScript\nPENGALAMAN\nFreelance web developer, 2025 - sekarang\nMembuat dashboard internal dengan React",
    });

    const extracted = await jsonPost("/api/profile/extract", {
      documentId: created.body?.data?.id,
    });

    profileId = extracted.body?.data?.id ?? "";

    const patched = await jsonPatch("/api/profile", {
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
    });

    profileId = patched.body?.data?.id ?? profileId;

    const first = await jsonPost("/api/sessions", {
      profileId,
      jobPostingId: null,
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
    });
    sessionA = first.body?.data?.id ?? "";

    const second = await jsonPost("/api/sessions", {
      profileId,
      jobPostingId: null,
      targetLang: "de-DE",
      level: "beginner",
      mode: "simulation",
    });
    sessionB = second.body?.data?.id ?? "";

    if (!profileId || !sessionA || !sessionB) {
      record(
        "PERSIAPAN profil + dua sesi",
        false,
        `profil=${profileId || "-"} sesiA=${sessionA || "-"} sesiB=${sessionB || "-"}`,
      );
      process.exit(1);
    }

    // Tanam turunan sesi (turn/answer/evaluation/correction/pronunciation/
    // report) lalu tandai sesi sebagai selesai supaya tren skor & filter
    // status punya data nyata.
    children = await seedSessionChildren({ userId, sessionId: sessionA });
    await sqlRows(
      "update sessions set status = 'completed' where id = any($1::uuid[])",
      [[sessionA, sessionB]],
    );

    console.log(
      `       profil=${profileId} sesiA=${sessionA} sesiB=${sessionB}`,
    );
  }

  // ---- PERSIAPAN: akun kedua (untuk uji kepemilikan) ------------------
  const jarSnapshot = snapshotJar();
  let otherProfileId = "";
  let otherSessionId = "";
  {
    const otherEmail = `gate4-other+${Date.now()}@interviu.local`;
    const registered = await jsonPost("/api/auth/register", {
      name: "Budi Santoso",
      email: otherEmail,
      password: "Password123",
      consentAccepted: true,
      consentVersion: "2026-12-v1",
    });

    const otherUserId = registered.body?.data?.user?.id ?? "";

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
      const patched = await jsonPatch("/api/profile", {
        headline: "Web Developer Intern",
        summary: "Siswa kelas XII yang sedang belajar web development.",
        skills: ["JavaScript", "HTML", "CSS"],
      });
      otherProfileId = patched.body?.data?.id ?? "";

      const session = await jsonPost("/api/sessions", {
        profileId: otherProfileId,
        jobPostingId: null,
        targetLang: "en-US",
        level: "intermediate",
        mode: "practice",
      });
      otherSessionId = session.body?.data?.id ?? "";
    }

    // Kembali ke akun utama sebelum memanggil API terproteksi.
    restoreJar(jarSnapshot);
  }

  // ---- GATE 1: ringkasan beranda ---------------------------------------
  {
    const { status, body } = await call("/api/home/summary");
    const quota = body?.data?.quota ?? {};
    record(
      "GATE 1  GET /api/home/summary",
      status === 200 &&
        typeof quota.dateWib === "string" &&
        Array.isArray(body?.data?.scoreTrend) &&
        typeof body?.data?.topLanguageNotesCount === "number",
      `HTTP ${status} dateWib=${quota.dateWib} tren=${body?.data?.scoreTrend?.length} catatan=${body?.data?.topLanguageNotesCount} kuota=sesi:${quota.sessionsUsed}/${quota.sessionsLimit} ai:${quota.aiCallsUsed}/${quota.aiCallsLimit} suara:${quota.speechSecondsUsed}/${quota.speechSecondsLimit}`,
    );
  }

  // ---- GATE 2: tanpa login ---------------------------------------------
  {
    const response = await fetch(`${BASE}/api/home/summary`);
    const body = (await response.json()) as any;
    record(
      "GATE 2  GET /api/home/summary tanpa login",
      response.status === 401 && body?.error?.code === "UNAUTHENTICATED",
      `HTTP ${response.status} code=${body?.error?.code}`,
    );
  }

  // ---- GATE 3: daftar sesi ---------------------------------------------
  {
    const { status, body } = await call("/api/sessions");
    const items = body?.data?.items ?? [];
    record(
      "GATE 3  GET /api/sessions (daftar + cursor)",
      status === 200 &&
        Array.isArray(items) &&
        items.length >= 2 &&
        "nextCursor" in (body?.data ?? {}),
      `HTTP ${status} item=${items.length} nextCursor=${String(body?.data?.nextCursor)}`,
    );
  }

  // ---- GATE 4: limit tidak valid --------------------------------------
  {
    const { status, body } = await call("/api/sessions?limit=0");
    record(
      "GATE 4  GET /api/sessions (limit 0)",
      status === 400 && body?.error?.code === "VALIDATION_ERROR",
      `HTTP ${status} code=${body?.error?.code} pesan="${body?.error?.message}"`,
    );
  }

  // ---- GATE 5: cursor rusak --------------------------------------------
  {
    const { status, body } = await call("/api/sessions?cursor=rusak%21%21");
    record(
      "GATE 5  GET /api/sessions (cursor rusak)",
      status === 400 && body?.error?.code === "VALIDATION_ERROR",
      `HTTP ${status} code=${body?.error?.code} pesan="${body?.error?.message}"`,
    );
  }

  // ---- GATE 6: filter status + targetLang -----------------------------
  {
    const completed = await call("/api/sessions?status=completed");
    const draft = await call("/api/sessions?status=draft");
    const german = await call("/api/sessions?targetLang=de-DE");

    const completedItems = completed.body?.data?.items ?? [];
    const draftItems = draft.body?.data?.items ?? [];
    const germanItems = german.body?.data?.items ?? [];

    record(
      "GATE 6  GET /api/sessions (filter status + targetLang)",
      completed.status === 200 &&
        completedItems.length >= 1 &&
        completedItems.every((item: any) => item.status === "completed") &&
        draftItems.length === 0 &&
        germanItems.length >= 1 &&
        germanItems.every((item: any) => item.targetLang === "de-DE"),
      `completed=${completedItems.length} draft=${draftItems.length} de-DE=${germanItems.length}`,
    );
  }

  // ---- GATE 7: cursor pagination tanpa duplikat ------------------------
  {
    const page1 = await call("/api/sessions?limit=1");
    const cursor = page1.body?.data?.nextCursor ?? null;
    const page2 = await call(`/api/sessions?limit=1&cursor=${encodeURIComponent(cursor ?? "")}`);

    const ids1 = (page1.body?.data?.items ?? []).map((item: any) => item.id);
    const ids2 = (page2.body?.data?.items ?? []).map((item: any) => item.id);
    const overlap = ids1.filter((id: string) => ids2.includes(id));

    record(
      "GATE 7  GET /api/sessions (cursor pagination, tanpa duplikat)",
      page1.status === 200 &&
        page2.status === 200 &&
        typeof cursor === "string" &&
        cursor.length > 0 &&
        ids1.length === 1 &&
        ids2.length === 1 &&
        overlap.length === 0,
      `hal1=${ids1.join(",")} hal2=${ids2.join(",")} tumpang=${overlap.length}`,
    );
  }

  // ---- GATE 8: hapus sesi milik orang lain -> 404 ----------------------
  {
    const { status, body } = await jsonDelete(
      `/api/sessions/${otherSessionId || "00000000-0000-4000-8000-000000000000"}`,
      {},
    );
    record(
      "GATE 8  DELETE /api/sessions/:id milik orang lain -> 404",
      status === 404 && body?.error?.code === "NOT_FOUND",
      `HTTP ${status} code=${body?.error?.code} (harus 404, bukan 403)`,
    );
  }

  // ---- GATE 9: hapus sesi milik sendiri --------------------------------
  {
    const { status, body } = await jsonDelete(`/api/sessions/${sessionA}`, {});
    record(
      "GATE 9  DELETE /api/sessions/:id milik sendiri",
      status === 200 &&
        body?.data?.deleted === true &&
        body?.data?.id === sessionA,
      `HTTP ${status} data=${JSON.stringify(body?.data)}`,
    );
  }

  // ---- GATE 10: cascade -------------------------------------------------
  {
    // Id turunan diambil saat menanam; setelah sesi dihapus, semua id itu
    // harus tidak ada lagi di tabelnya masing-masing.
    const checks: Array<[string, string, string]> = [
      ["turns", "turns", children.turnId],
      ["answers", "answers", children.answerId],
      ["evaluations", "evaluations", children.evaluationId],
      ["corrections", "corrections", children.correctionId],
      [
        "pronunciation_results",
        "pronunciation_results",
        children.pronunciationId,
      ],
      ["reports", "reports", children.reportId],
    ];

    const counts: Record<string, number> = {};
    for (const [label, table, id] of checks) {
      if (!id) {
        counts[label] = -1;
        continue;
      }
      counts[label] = await countRows(
        `select count(*)::int as c from ${table} where id = $1::uuid`,
        [id],
      );
    }

    const allZero =
      Object.keys(counts).length === checks.length &&
      Object.values(counts).every((value) => value === 0);

    record(
      "GATE 10 DELETE sesi -&gt; seluruh turunan terhapus (cascade)",
      allZero,
      Object.entries(counts)
        .map(([table, value]) => `${table}=${value}`)
        .join(" "),
    );
  }

  // ---- GATE 11: ambil pengaturan ---------------------------------------
  {
    const { status, body } = await call("/api/me/settings");
    const consent = body?.data?.consent ?? {};
    record(
      "GATE 11 GET /api/me/settings",
      status === 200 &&
        typeof body?.data?.name === "string" &&
        typeof body?.data?.defaultTargetLang === "string" &&
        typeof consent.status === "string",
      `HTTP ${status} nama=${body?.data?.name} target=${body?.data?.defaultTargetLang} mode=${body?.data?.defaultMode} consent=${consent.status}`,
    );
  }

  // ---- GATE 12: simpan pengaturan --------------------------------------
  {
    const { status, body } = await jsonPatch("/api/me/settings", {
      name: "Rani Putri",
      defaultTargetLang: "de-DE",
      defaultMode: "simulation",
      preferredUiLang: "en",
    });
    record(
      "GATE 12 PATCH /api/me/settings",
      status === 200 &&
        body?.data?.defaultTargetLang === "de-DE" &&
        body?.data?.defaultMode === "simulation" &&
        body?.data?.preferredUiLang === "en",
      `HTTP ${status} target=${body?.data?.defaultTargetLang} mode=${body?.data?.defaultMode} ui=${body?.data?.preferredUiLang}`,
    );
  }

  // ---- GATE 13: nama tidak valid ---------------------------------------
  {
    const { status, body } = await jsonPatch("/api/me/settings", { name: "R" });
    record(
      "GATE 13 PATCH /api/me/settings (nama 1 huruf)",
      status === 400 && body?.error?.code === "VALIDATION_ERROR",
      `HTTP ${status} code=${body?.error?.code} pesan="${body?.error?.message}"`,
    );
  }

  // ---- GATE 14: ekspor data --------------------------------------------
  {
    const { status, body, text } = await call("/api/me/export");
    const leaked =
      text.includes("passwordHash") ||
      text.includes("password_hash") ||
      text.includes("tokenHash") ||
      text.includes("token_hash");

    record(
      "GATE 14 GET /api/me/export (tanpa passwordHash)",
      status === 200 &&
        body?.data?.account?.email === email &&
        Array.isArray(body?.data?.sessions) &&
        Array.isArray(body?.data?.documents) &&
        !leaked,
      `HTTP ${status} akun=${body?.data?.account?.email} sesi=${body?.data?.sessions?.length} dokumen=${body?.data?.documents?.length} bocor=${leaked}`,
    );
  }

  // ---- GATE 15: saran karier --------------------------------------------
  {
    const { status, body } = await jsonPost("/api/career/suggestions", {
      profileId,
      preferredLang: "en-US",
    });
    const suggestions = body?.data?.suggestions ?? [];
    const factsValid = suggestions.every(
      (item: any) =>
        Array.isArray(item.matchedFacts) &&
        item.matchedFacts.length > 0 &&
        typeof item.sampleJobSummary === "string" &&
        item.sampleJobSummary.length >= 30,
    );

    record(
      "GATE 15 POST /api/career/suggestions",
      status === 200 &&
        body?.data?.isEstimation === true &&
        typeof body?.data?.disclaimerId === "string" &&
        suggestions.length >= 2 &&
        suggestions.length <= 3 &&
        factsValid,
      `HTTP ${status} saran=${suggestions.length} disclaimer="${String(body?.data?.disclaimerId).slice(0, 50)}" faktaValid=${factsValid}`,
    );
  }

  // ---- GATE 16: saran karier untuk profil orang lain -> 404 ------------
  {
    const { status, body } = await jsonPost("/api/career/suggestions", {
      profileId: otherProfileId || "00000000-0000-4000-8000-000000000000",
    });
    record(
      "GATE 16 POST /api/career/suggestions (profil orang lain -> 404)",
      status === 404 && body?.error?.code === "NOT_FOUND",
      `HTTP ${status} code=${body?.error?.code} (harus 404, bukan 403)`,
    );
  }

  // ---- GATE 17: pencabutan persetujuan ---------------------------------
  {
    const { status, body } = await jsonPost("/api/me/consent/revoke", {});
    record(
      "GATE 17 POST /api/me/consent/revoke",
      status === 200 && body?.data?.status === "revoked",
      `HTTP ${status} data=${JSON.stringify(body?.data)}`,
    );
  }

  // ---- GATE 18: setelah pencabutan, endpoint AI terblokir --------------
  {
    const { status, body } = await jsonPost("/api/sessions", {
      profileId,
      jobPostingId: null,
      targetLang: "en-US",
      level: "intermediate",
      mode: "practice",
    });
    record(
      "GATE 18 setelah pencabutan -&gt; POST /api/sessions 403 CONSENT_REQUIRED",
      status === 403 && body?.error?.code === "CONSENT_REQUIRED",
      `HTTP ${status} code=${body?.error?.code} pesan="${body?.error?.message}"`,
    );
  }

  // ---- GATE 19: konfirmasi hapus akun salah ---------------------------
  {
    const { status, body } = await jsonDelete("/api/me", {
      confirmationText: "hapus",
    });
    const fieldErrors = body?.error?.fieldErrors ?? {};
    record(
      "GATE 19 DELETE /api/me (konfirmasi salah)",
      status === 400 &&
        body?.error?.code === "VALIDATION_ERROR" &&
        Array.isArray(fieldErrors.confirmationText),
      `HTTP ${status} code=${body?.error?.code} fieldErrors=${JSON.stringify(fieldErrors.confirmationText ?? null)}`,
    );
  }

  // ---- GATE 20: hard delete akun ---------------------------------------
  const aiRunIds = (
    await sqlRows<{ id: string }>(
      "select id from ai_runs where user_id = $1::uuid",
      [userId],
    )
  ).map((row) => row.id);

  const auditIds = (
    await sqlRows<{ id: string }>(
      "select id from audit_events where actor_id = $1::uuid",
      [userId],
    )
  ).map((row) => row.id);

  {
    const { status, body } = await jsonDelete("/api/me", {
      confirmationText: "HAPUS",
    });
    record(
      "GATE 20 DELETE /api/me (hard delete)",
      status === 200 && body?.data?.deleted === true,
      `HTTP ${status} data=${JSON.stringify(body?.data)}`,
    );
  }

  // ---- GATE 21: seluruh data pengguna hilang ---------------------------
  {
    const tables: Array<[string, string]> = [
      ["users", "select count(*)::int as c from users where id = $1::uuid"],
      [
        "auth_sessions",
        "select count(*)::int as c from auth_sessions where user_id = $1::uuid",
      ],
      [
        "consents",
        "select count(*)::int as c from consents where user_id = $1::uuid",
      ],
      [
        "documents",
        "select count(*)::int as c from documents where user_id = $1::uuid",
      ],
      [
        "profiles",
        "select count(*)::int as c from profiles where user_id = $1::uuid",
      ],
      [
        "job_postings",
        "select count(*)::int as c from job_postings where user_id = $1::uuid",
      ],
      [
        "language_notes",
        "select count(*)::int as c from language_notes where user_id = $1::uuid",
      ],
      [
        "sessions",
        "select count(*)::int as c from sessions where user_id = $1::uuid",
      ],
      [
        "answers",
        "select count(*)::int as c from answers where user_id = $1::uuid",
      ],
      [
        "reports",
        "select count(*)::int as c from reports where user_id = $1::uuid",
      ],
      [
        "pronunciation_results",
        "select count(*)::int as c from pronunciation_results where user_id = $1::uuid",
      ],
      [
        "usage_counters",
        "select count(*)::int as c from usage_counters where scope_key = $1",
      ],
      [
        "ai_runs",
        "select count(*)::int as c from ai_runs where user_id = $1::uuid",
      ],
    ];

    const counts: Record<string, number> = {};
    for (const [label, query] of tables) {
      counts[label] = await countRows(query, [userId]);
    }

    const allZero = Object.values(counts).every((value) => value === 0);
    record(
      "GATE 21 hard delete -&gt; 13 tabel pengguna kosong",
      allZero,
      Object.entries(counts)
        .map(([table, value]) => `${table}=${value}`)
        .join(" "),
    );
  }

  // ---- GATE 22: jejak metadata tetap ada, tapi anonim -------------------
  {
    const aiStillThere = await countRows(
      "select count(*)::int as c from ai_runs where id = any($1::uuid[])",
      [aiRunIds],
    );
    const aiAnonymized = await countRows(
      "select count(*)::int as c from ai_runs where id = any($1::uuid[]) and user_id is null",
      [aiRunIds],
    );
    const auditStillThere = await countRows(
      "select count(*)::int as c from audit_events where id = any($1::uuid[])",
      [auditIds],
    );
    const auditAnonymized = await countRows(
      "select count(*)::int as c from audit_events where id = any($1::uuid[]) and actor_id is null",
      [auditIds],
    );

    record(
      "GATE 22 hard delete -&gt; ai_runs &amp; audit_events tetap, anonim",
      aiRunIds.length > 0 &&
        auditIds.length > 0 &&
        aiStillThere === aiRunIds.length &&
        aiAnonymized === aiRunIds.length &&
        auditStillThere === auditIds.length &&
        auditAnonymized === auditIds.length,
      `ai_runs=${aiStillThere}/${aiRunIds.length} anonim=${aiAnonymized} audit_events=${auditStillThere}/${auditIds.length} anonim=${auditAnonymized}`,
    );
  }

  // ---- GATE 23: cookie sesi ikut terhapus ------------------------------
  {
    const { status, body } = await call("/api/me/settings");
    record(
      "GATE 23 hard delete -&gt; cookie sesi dihapus (akses berikutnya 401)",
      status === 401 && body?.error?.code === "UNAUTHENTICATED",
      `HTTP ${status} code=${body?.error?.code}`,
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
  console.log("\n=== RINGKASAN GATE BATCH 4 ===");
  console.log(`${results.length - failed.length}/${results.length} gate hijau.`);

  if (failed.length > 0) {
    console.log("Gagal:", failed.map((result) => result.name).join(", "));
    process.exit(1);
  }
}

await main();
