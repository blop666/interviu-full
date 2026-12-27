import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

import { HttpError } from "@/lib/http";

export const FETCH_TIMEOUT_MS = 15_000;
export const MAX_RESPONSE_BYTES = 1_048_576;
export const MAX_REDIRECTS = 2;

// Job boards commonly return a bot-block page to custom server-side user
// agents even when the public HTML is available.
const FETCHER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36";

function isBlockedIPv4(ip: string): boolean {
  const parts = ip.split(".").map((part) => Number(part));
  if (parts.length !== 4) return true;
  if (parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return true;
  }

  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
  if (a >= 224) return true; // multicast + reserved

  return false;
}

function isBlockedIPv6(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (lower === "::1" || lower === "::") return true;
  if (lower.startsWith("fe80")) return true; // link-local
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // unique local
  if (lower.startsWith("ff")) return true; // multicast

  const mapped = lower.match(/::ffff:(\d+\.\d+\.\d+\.\d+)/);
  if (mapped?.[1]) return isBlockedIPv4(mapped[1]);

  return false;
}

/** True bila alamat IP aman untuk diakses (publik, bukan privat/loopback). */
export function isSafePublicIp(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) return !isBlockedIPv4(ip);
  if (version === 6) return !isBlockedIPv6(ip);
  return false;
}

/**
 * Semua kegagalan fetch-lowongan memakai pesan yang sama agar pengguna
 * tidak bisa membedakan penyebab internal (DNS, TLS, IP privat, dsb.).
 */
function fetchFailed(): HttpError {
  return new HttpError(
    "JOB_FETCH_FAILED",
    "Link lowongan tidak dapat dibaca atau diblokir. Silakan tempel teks lowongan secara manual.",
  );
}

/** Validasi skema, kredensial, dan resolusi DNS sebelum connects. */
export async function assertPublicUrl(url: URL): Promise<void> {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw fetchFailed();
  }

  if (url.username || url.password) {
    throw fetchFailed();
  }

  const host = url.hostname;
  if (isIP(host)) {
    if (!isSafePublicIp(host)) {
      throw fetchFailed();
    }
    return;
  }

  let addresses: Array<{ address: string }>;
  try {
    addresses = await lookup(host, { all: true });
  } catch {
    throw fetchFailed();
  }

  if (addresses.length === 0) {
    throw fetchFailed();
  }

  for (const entry of addresses) {
    if (!isSafePublicIp(entry.address)) {
      throw fetchFailed();
    }
  }
}

async function readLimitedBody(
  response: Response,
  maxBytes: number,
): Promise<Buffer> {
  const reader = response.body?.getReader();
  if (!reader) return Buffer.alloc(0);

  const chunks: Buffer[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;

    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw fetchFailed();
    }
    chunks.push(Buffer.from(value));
  }

  return Buffer.concat(chunks);
}

export type SafeFetchResult = {
  text: string;
  finalUrl: string;
};

/**
 * Ambil halaman lowongan dengan protections SSRF:
 * hanya http/https, DNS dicek sebelum connects, redirect maksimum 2 dan
 * dicek ulang tiap hop, timeout 8 detik total, respons maksimum 1 MB.
 */
export async function safeFetchText(
  target: string,
  options?: {
    timeoutMs?: number;
    maxBytes?: number;
    maxRedirects?: number;
  },
): Promise<SafeFetchResult> {
  const timeoutMs = options?.timeoutMs ?? FETCH_TIMEOUT_MS;
  const maxBytes = options?.maxBytes ?? MAX_RESPONSE_BYTES;
  const maxRedirects = options?.maxRedirects ?? MAX_REDIRECTS;
  const deadline = Date.now() + timeoutMs;

  let currentUrl = new URL(target);

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    await assertPublicUrl(currentUrl);

    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      throw fetchFailed();
    }

    const response = await fetch(currentUrl, {
      redirect: "manual",
      signal: AbortSignal.timeout(remaining),
      headers: {
        "User-Agent": FETCHER_USER_AGENT,
        Accept: "text/html,application/xhtml+xml,text/plain",
        "Accept-Language": "id-ID,id;q=0.9,en;q=0.8",
      },
    }).catch(() => {
      throw fetchFailed();
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) {
        throw fetchFailed();
      }
      currentUrl = new URL(location, currentUrl);
      continue;
    }

    if (!response.ok) {
      throw fetchFailed();
    }

    const buffer = await readLimitedBody(response, maxBytes);
    return {
      text: htmlToPlainText(buffer.toString("utf8")),
      finalUrl: currentUrl.toString(),
    };
  }

  throw fetchFailed();
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " ",
};

export function decodeEntities(input: string): string {
  return input.replace(
    /&(amp|lt|gt|quot|nbsp|#39);/g,
    (match) => ENTITIES[match] ?? match,
  );
}

/** Buang tag, script, dan style; sisakan teks yang terbaca manusia. */
export function htmlToPlainText(html: string): string {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}
