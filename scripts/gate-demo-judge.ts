/**
 * Gate verifikasi API-AUTH-003: Demo Judge Sandbox.
 *
 * Menguji alur juri demo secara end-to-end:
 * 1. POST /api/auth/demo -> 200 (role DEMO_JUDGE, session cookie)
 * 2. GET /api/auth/me -> 200 (verifikasi identitas juri)
 * 3. POST /api/demo/reset -> 200 (reset sandbox dan seed sesi contoh)
 * 4. POST /api/auth/login dengan email juri + password -> 200
 * 5. DELETE /api/me -> 403 FORBIDDEN (perlindungan akun juri dari hard-delete)
 * 6. POST /api/auth/login dengan password salah -> 401 UNAUTHENTICATED
 *
 * Jalankan:
 *   GATE_BASE=http://localhost:3100 npm run gate:demo
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- bentuk respons dibaca dinamis */
import { config as loadEnvFile } from "dotenv";

loadEnvFile({ path: [".env.local", ".env"] });

const BASE = process.env.GATE_BASE ?? "http://localhost:3100";
const EMAIL = (process.env.DEMO_JUDGE_EMAIL ?? "demo@interviu.local").trim().toLowerCase();
const PASSWORD = process.env.DEMO_JUDGE_PASSWORD ?? "D@ttebasa2009";

type GateStep = { name: string; ok: boolean; detail: string };
const steps: GateStep[] = [];

function record(name: string, ok: boolean, detail: string): void {
  steps.push({ name, ok, detail });
  console.log(`${ok ? "[PASS]" : "[FAIL]"} ${name}`);
  console.log(`       ${detail}`);
}

const jar = new Map<string, string>();

function cookieHeader(): string {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}

function storeCookies(res: Response): void {
  for (const entry of (res.headers as any).getSetCookie?.() ?? []) {
    const [pair] = entry.split(";");
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    jar.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
  }
}

async function callApi(path: string, init: RequestInit = {}): Promise<{ status: number; body: any }> {
  const headers = new Headers(init.headers ?? {});
  const c = cookieHeader();
  if (c) headers.set("cookie", c);

  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  storeCookies(res);
  const text = await res.text();
  let body: any = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = { raw: text.slice(0, 300) };
  }
  return { status: res.status, body };
}

async function main(): Promise<void> {
  console.log("=== InterviU - Gate Verifikasi API-AUTH-003 (Akun Juri Demo) ===");
  console.log(`Base URL : ${BASE}`);
  console.log(`Akun juri: ${EMAIL}\n`);

  // 1. POST /api/auth/demo
  jar.clear();
  const demoLogin = await callApi("/api/auth/demo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: PASSWORD }),
  });
  const demoUser = demoLogin.body?.data?.user;
  record(
    "1. POST /api/auth/demo (satu-klik login juri)",
    demoLogin.status === 200 && demoUser?.role === "DEMO_JUDGE" && demoUser?.email === EMAIL,
    `HTTP ${demoLogin.status} role=${demoUser?.role ?? "-"} email=${demoUser?.email ?? "-"}`,
  );

  // 2. GET /api/auth/me
  const me = await callApi("/api/auth/me");
  const meUser = me.body?.data?.user;
  record(
    "2. GET /api/auth/me (identitas sesi juri)",
    me.status === 200 && meUser?.role === "DEMO_JUDGE" && meUser?.id === demoUser?.id,
    `HTTP ${me.status} role=${meUser?.role ?? "-"} id=${meUser?.id ?? "-"}`,
  );

  // 3. POST /api/demo/reset
  const reset = await callApi("/api/demo/reset", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  record(
    "3. POST /api/demo/reset (reset sandbox juri)",
    reset.status === 200 && reset.body?.data?.reset === true,
    `HTTP ${reset.status} reset=${Boolean(reset.body?.data?.reset)} seeded=${reset.body?.data?.seededSessionsCount ?? 0}`,
  );

  // 4. DELETE /api/me (negatif - akun juri dilindungi dari hard-delete)
  const del = await callApi("/api/me", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ confirmation: "HAPUS" }),
  });
  record(
    "4. DELETE /api/me (proteksi: juri dilarang hard-delete)",
    del.status === 403,
    `HTTP ${del.status} code=${del.body?.error?.code ?? "-"}`,
  );

  // 5. POST /api/auth/login dengan email + password juri
  jar.clear();
  const passLogin = await callApi("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  const passUser = passLogin.body?.data?.user;
  record(
    "5. POST /api/auth/login (login password juri)",
    passLogin.status === 200 && passUser?.role === "DEMO_JUDGE",
    `HTTP ${passLogin.status} role=${passUser?.role ?? "-"} email=${passUser?.email ?? "-"}`,
  );

  // 6. POST /api/auth/login dengan password salah (negatif)
  jar.clear();
  const wrongPass = await callApi("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: "PasswordSalah123" }),
  });
  record(
    "6. POST /api/auth/login (password salah ditolak)",
    wrongPass.status === 401,
    `HTTP ${wrongPass.status} code=${wrongPass.body?.error?.code ?? "-"}`,
  );

  // Ringkasan
  const failed = steps.filter((s) => !s.ok);
  console.log(`\nRingkasan: ${steps.length - failed.length}/${steps.length} pemeriksaan lolos.`);
  if (failed.length > 0) {
    console.error(`GAGAL: ${failed.map((s) => s.name).join(", ")}`);
    process.exit(1);
  }
}

await main();
