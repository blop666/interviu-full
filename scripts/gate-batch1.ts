/**
 * Gate keluar Batch 1 (`docs/02_BATCH_ROADMAP.md` §4.4).
 *
 * Menjalankan SEMUA gate yang harus observable, lalu mencetak ringkasan
 * dan keluar dengan kode bukan-nol bila ada yang gagal.
 *
 * Pakai:
 *   npm run dev -- --port 3100
 *   GATE_BASE=http://localhost:3100 npm run gate:batch1
 *
 * Flag:
 *   --api-only  hanya gate API + cek ai_runs (lewati test/lint/build/smoke)
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- bentuk respons API dibaca dinamis */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { config as loadEnvFile } from "dotenv";
import JSZip from "jszip";

loadEnvFile({ path: [".env.local", ".env"] });

const BASE = process.env.GATE_BASE ?? "http://localhost:3000";
const API_ONLY = process.argv.includes("--api-only");

const CV_LINES = [
  "Rani Putri",
  "Rekayasa Perangkat Lunak, SMK Negeri 2 Bandung",
  "",
  "PENDIDIKAN",
  "SMK Negeri 2 Bandung, Rekayasa Perangkat Lunak, 2023 - 2026",
  "SMP Negeri 5 Bandung, 2020 - 2023",
  "",
  "KEAHLIAN",
  "HTML, CSS, JavaScript, React, TypeScript",
  "PostgreSQL, MySQL, Figma, Git, VS Code",
  "",
  "PENGALAMAN",
  "Freelance web developer, 2025 - sekarang, landing page untuk UMKM lokal",
  "Peserta Latihan Website Fundamental Batch 4, 2024",
  "",
  "BAHASA",
  "Bahasa Indonesia (asli), Bahasa Inggris (menengah)",
];

const JOB_TEXT = [
  "Frontend Engineering Intern - PT Contoh Global",
  "We are looking for a Frontend Engineering Intern to join our product team in Bandung.",
  "Requirements:",
  "- Strong HTML, CSS and JavaScript fundamentals",
  "- Experience with React or Vue",
  "- Ability to write clean and maintainable code",
  "- Good written English communication",
  "Nice to have:",
  "- Familiarity with TypeScript",
  "- Git branching workflow experience",
  "- Familiar with Figma",
].join("\n");

// ---------------------------------------------------------------- fixtures

function escapePdfText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function buildPdf(lines: string[]): Buffer {
  const content = lines
    .map(
      (line, index) =>
        `BT /F1 12 Tf 72 ${720 - index * 18} Td (${escapePdfText(line)}) Tj ET`,
    )
    .join("\n");
  const stream = `${content}\n`;

  const objects: string[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}endstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];

  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf +=
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n` +
    `startxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "latin1");
}

async function buildDocx(lines: string[]): Promise<Buffer> {
  const zip = new JSZip();

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
  );

  const paragraphs = lines
    .map(
      (line) =>
        `<w:p><w:r><w:t xml:space="preserve">${line
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")}</w:t></w:r></w:p>`,
    )
    .join("");

  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${paragraphs}</w:body>
</w:document>`,
  );

  return zip.generateAsync({ type: "nodebuffer" });
}

async function writeFixtures(): Promise<string> {
  const dir = join(tmpdir(), "interviu-gate-batch1");
  mkdirSync(dir, { recursive: true });

  writeFileSync(join(dir, "cv.txt"), CV_LINES.join("\n"), "utf8");
  writeFileSync(join(dir, "cv.pdf"), buildPdf(CV_LINES));
  writeFileSync(join(dir, "cv.docx"), await buildDocx(CV_LINES));

  return dir;
}

// ------------------------------------------------------------------- runner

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

function runNpm(
  script: string,
  extraEnv?: Record<string, string>,
): { ok: boolean; detail: string } {
  // Di Windows, `npm` adalah skrip batch dan tidak bisa dipanggil langsung
  // lewat execFileSync (EINVAL). Menjalankan lewat `cmd.exe /c` dengan
  // perintah yang dirakit sendiri menyelesaikan hal ini: `shell: true`
  // memicu peringatan DEP0190, sedangkan proses `.cmd` tanpa shell ditolak.
  // `script` selalu konstanta internal, bukan input pengguna.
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

// --------------------------------------------------------------------- gate

async function main(): Promise<void> {
  console.log(`InterviU — Gate keluar Batch 1\nbase: ${BASE}\n`);

  const fixtures = await writeFixtures();

  // 1. health
  {
    const { status, body } = await call("/api/health");
    record(
      "GATE 1  GET /api/health",
      status === 200 &&
        body?.data?.status === "ok" &&
        body?.data?.database === "up" &&
        body?.data?.providers?.llm === "configured",
      `HTTP ${status} status=${body?.data?.status} db=${body?.data?.database} llm=${body?.data?.providers?.llm}`,
    );
  }

  // 2. register
  const email = `gate+${Date.now()}@interviu.local`;
  let documentId: string | null = null;
  {
    const { status, body, headers } = await call("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Rani Putri",
        email,
        password: "Password123",
        consentAccepted: true,
        consentVersion: "2026-12-v1",
      }),
    });

    const setCookie = headers.getSetCookie?.() ?? [];
    const session = setCookie.find((entry) => entry.startsWith("interviu_session="));

    record(
      "GATE 2  POST /api/auth/register",
      status === 201 && Boolean(body?.data?.user?.id) && Boolean(session?.includes("HttpOnly")),
      `HTTP ${status} user=${body?.data?.user?.id} httpOnly=${Boolean(session?.includes("HttpOnly"))} sameSite=${session?.includes("SameSite=Lax")}`,
    );
  }

  // 3. login
  {
    const { status, body } = await call("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: "Password123" }),
    });
    record(
      "GATE 3  POST /api/auth/login",
      status === 200 && body?.data?.user?.email === email,
      `HTTP ${status} email=${body?.data?.user?.email}`,
    );
  }

  // 4. me
  {
    const { status, body } = await call("/api/auth/me");
    record(
      "GATE 4  GET /api/auth/me",
      status === 200 && body?.data?.user?.consentGranted === true,
      `HTTP ${status} consentGranted=${body?.data?.user?.consentGranted} role=${body?.data?.user?.role}`,
    );
  }

  // 5. documents (TXT / PDF / DOCX)
  for (const [label, file, mime] of [
    ["TXT", "cv.txt", "text/plain"],
    ["PDF", "cv.pdf", "application/pdf"],
    [
      "DOCX",
      "cv.docx",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
  ] as const) {
    const form = new FormData();
    const buffer = await (await import("node:fs/promises")).readFile(
      join(fixtures, file),
    );
    form.set("file", new File([buffer], file, { type: mime }));
    form.set("kind", "cv");
    form.set("title", `CV Rani Putri (${label})`);

    const { status, body } = await call("/api/documents", {
      method: "POST",
      body: form,
    });

    const charCount = body?.data?.charCount ?? 0;
    const ok = status === 201 && charCount > 50;
    record(
      `GATE 5  POST /api/documents (${label})`,
      ok,
      `HTTP ${status} charCount=${charCount} status=${body?.data?.status}`,
    );

    if (label === "TXT" && ok) documentId = body.data.id;
  }

  // 6. profile extract
  {
    const { status, body } = await call("/api/profile/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documentId }),
    });
    const skills = body?.data?.skills ?? [];
    record(
      "GATE 6  POST /api/profile/extract",
      status === 200 && skills.length > 0 && Boolean(body?.data?.headline),
      `HTTP ${status} headline="${body?.data?.headline}" skills=${skills.length} experiences=${(body?.data?.experiences ?? []).length} education=${(body?.data?.education ?? []).length}`,
    );
  }

  // 7. job postings
  let jobPostingId: string | null = null;
  {
    const { status, body } = await call("/api/job-postings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rawText: JOB_TEXT }),
    });
    const requirements = body?.data?.requirements ?? [];
    if (status === 201) jobPostingId = body.data.id;
    record(
      "GATE 7  POST /api/job-postings",
      status === 201 &&
        requirements.length > 0 &&
        body?.data?.suggestedTargetLang === "en-US",
      `HTTP ${status} role="${body?.data?.roleTitle}" requirements=${requirements.length} targetLang=${body?.data?.suggestedTargetLang} detected=${body?.data?.detectedLanguage}`,
    );
  }

  // 8. GET /api/usage
  {
    const { status, body } = await call("/api/usage");
    const aiCalls = body?.data?.aiCallsUsed ?? -1;
    record(
      "GATE 8  GET /api/usage",
      status === 200 && aiCalls >= 0 && body?.data?.dateWib !== undefined,
      `HTTP ${status} dateWib=${body?.data?.dateWib} aiCalls=${aiCalls}/${body?.data?.aiCallsLimit} sessions=${body?.data?.sessionsUsed}/${body?.data?.sessionsLimit}`,
    );
  }

  // 9. GET /api/documents (daftar)
  {
    const { status, body } = await call("/api/documents");
    const items = body?.data?.items ?? [];
    record(
      "GATE 9  GET /api/documents",
      status === 200 && items.length >= 3,
      `HTTP ${status} items=${items.length} nextCursor=${body?.data?.nextCursor ?? "null"}`,
    );
  }

  // 10. GET /api/profile
  {
    const { status, body } = await call("/api/profile");
    record(
      "GATE 10 GET /api/profile",
      status === 200 && Boolean(body?.data?.id),
      `HTTP ${status} id=${body?.data?.id} isConfirmed=${body?.data?.isConfirmed}`,
    );
  }

  // 11. PATCH /api/profile
  {
    const { status, body } = await call("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        headline: "Frontend Developer Intern",
        skills: ["HTML", "CSS", "JavaScript", "HTML"],
        experiences: [
          {
            role: "Freelance Web Developer",
            organization: "",
            period: "2025 - sekarang",
            highlights: ["Membuat landing page UMKM"],
          },
        ],
        languages: [{ name: "Bahasa Inggris", selfLevel: "Menengah" }],
      }),
    });
    const skills = body?.data?.skills ?? [];
    const experiences = body?.data?.experiences ?? [];
    record(
      "GATE 11 PATCH /api/profile",
      status === 200 &&
        body?.data?.headline === "Frontend Developer Intern" &&
        skills.length === 3 &&
        experiences[0]?.organization === null,
      `HTTP ${status} headline="${body?.data?.headline}" skills=${skills.length} (duplikat dibuang) organization=${JSON.stringify(experiences[0]?.organization)}`,
    );
  }

  // 12. GET /api/job-postings (daftar)
  {
    const { status, body } = await call("/api/job-postings");
    const items = body?.data?.items ?? [];
    record(
      "GATE 12 GET /api/job-postings",
      status === 200 && items.length >= 1,
      `HTTP ${status} items=${items.length}`,
    );
  }

  // 13. GET /api/job-postings/[jobId]
  {
    const { status, body } = await call(`/api/job-postings/${jobPostingId}`);
    record(
      "GATE 13 GET /api/job-postings/[jobId]",
      status === 200 && body?.data?.id === jobPostingId,
      `HTTP ${status} id=${body?.data?.id} role="${body?.data?.roleTitle}"`,
    );
  }

  // 14. Isolasi tenant: lowongan user lain harus 404, bukan 403
  {
    const other = `gate+other+${Date.now()}@interviu.local`;
    const savedCookie = cookieHeader();

    jar.clear();
    await call("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Budi Santoso",
        email: other,
        password: "Password123",
        consentAccepted: true,
        consentVersion: "2026-12-v1",
      }),
    });

    const { status, body } = await call(`/api/job-postings/${jobPostingId}`);
    const code = body?.error?.code;

    // Kembalikan sesi ke akun pertama.
    jar.clear();
    for (const pair of savedCookie.split("; ")) {
      const index = pair.indexOf("=");
      if (index > 0) jar.set(pair.slice(0, index), pair.slice(index + 1));
    }

    record(
      "GATE 14 isolasi tenant (lowongan user lain)",
      status === 404 && code === "NOT_FOUND",
      `HTTP ${status} code=${code} (harus 404 NOT_FOUND, bukan 403)`,
    );
  }

  // 15. POST /api/language-notes + GET + PATCH + DELETE
  {
    const created = await call("/api/language-notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetLang: "en-US",
        category: "grammar",
        pattern: "I have worked on",
        explanationId: "Sudah pernah dipakai",
      }),
    });
    const noteId = created.body?.data?.id;

    const list = await call("/api/language-notes?targetLang=en-US");
    const items = list.body?.data?.items ?? [];

    const patched = await call(`/api/language-notes/${noteId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: false }),
    });

    const deleted = await call(`/api/language-notes/${noteId}`, {
      method: "DELETE",
    });

    record(
      "GATE 15 POST/GET/PATCH/DELETE /api/language-notes",
      created.status === 201 &&
        noteId &&
        list.status === 200 &&
        items.length >= 1 &&
        patched.status === 200 &&
        patched.body?.data?.isActive === false &&
        deleted.status === 200 &&
        deleted.body?.data?.deleted === true,
      `create=${created.status} list=${list.status}(${items.length}) patch=${patched.status}(isActive=${patched.body?.data?.isActive}) delete=${deleted.status}`,
    );
  }

  // 16. POST /api/auth/consent
  {
    const { status, body } = await call("/api/auth/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ version: "2026-12-v1", accepted: true }),
    });
    record(
      "GATE 16 POST /api/auth/consent",
      status === 200 && body?.data?.consentGranted === true,
      `HTTP ${status} version=${body?.data?.version}`,
    );
  }

  // 17. DELETE /api/documents/[documentId]
  {
    const { status, body } = await call(`/api/documents/${documentId}`, {
      method: "DELETE",
    });
    record(
      "GATE 17 DELETE /api/documents/[documentId]",
      status === 200 && body?.data?.deleted === true,
      `HTTP ${status} id=${body?.data?.id}`,
    );
  }

  // 18. Endpoint tanpa sesi harus 401
  {
    const savedCookie = cookieHeader();
    jar.clear();
    const { status, body } = await call("/api/profile");
    const code = body?.error?.code;

    for (const pair of savedCookie.split("; ")) {
      const index = pair.indexOf("=");
      if (index > 0) jar.set(pair.slice(0, index), pair.slice(index + 1));
    }

    record(
      "GATE 18 endpoint terlindungi tanpa sesi",
      status === 401 && code === "UNAUTHENTICATED",
      `HTTP ${status} code=${code}`,
    );
  }

  // 19. POST /api/auth/logout (idempotent)
  {
    const { status, body } = await call("/api/auth/logout", { method: "POST" });
    record(
      "GATE 19 POST /api/auth/logout",
      status === 200 && body?.data?.loggedOut === true,
      `HTTP ${status} loggedOut=${body?.data?.loggedOut}`,
    );
  }

  // 20. ai_runs hanya metadata (tidak ada isi percakapan / CV / jawaban)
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
    const successCount = rows[0]?.c ?? 0;

    record(
      "GATE 20 ai_runs metadata-only",
      forbidden.length === 0 && successCount > 0,
      `kolom=${
        columns.length
      } kolom-berisi-teks=${forbidden.length > 0 ? forbidden.join(",") : "tidak ada"} ai_runs sukses=${successCount}`,
    );
  }

  if (!API_ONLY) {
    for (const script of ["llm:smoke", "test", "lint", "build"]) {
      // Build memakai folder terpisah supaya artefak `next dev` yang sedang
      // berjalan tidak tertimpa.
      const outcome = runNpm(script, script === "build" ? { NEXT_DIST_DIR: ".next-gate" } : undefined);
      record(`GATE ${script}  npm run ${script}`, outcome.ok, outcome.detail);
    }
  }

  const failed = results.filter((result) => !result.ok);
  console.log("\n=== RINGKASAN GATE BATCH 1 ===");
  console.log(`${results.length - failed.length}/${results.length} gate hijau.`);

  if (failed.length > 0) {
    console.log("Gagal:", failed.map((result) => result.name).join(", "));
    process.exit(1);
  }
}

await main();
