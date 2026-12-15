import { HttpError } from "@/lib/http";

const ROBOTS_TIMEOUT_MS = 2_000;
const ROBOTS_MAX_BYTES = 65_536;
const FETCHER_USER_AGENT = "InterviU-JobFetcher/1.0";

/**
 * Pemeriksaan robots.txt SINGKAT (keputusan final BR-JOB-001):
 * hanya mencari blok `User-agent: *` yang memuat `Disallow: /`.
 * Tidak ada parser penuh (tanpa Allow, Disallow per-path, wildcard, $).
 *
 * Fail-open: bila robots.txt tidak ditemukan, timeout, atau status non-2xx,
 * fetch tetap diizinkan.
 */
export function robotsDisallowsAll(robotsText: string): boolean {
  const lines = robotsText
    .split(/\r?\n/)
    .map((line) => line.replace(/#.*$/, "").trim());

  let inWildcardBlock = false;

  for (const line of lines) {
    if (!line) continue;

    const separator = line.indexOf(":");
    if (separator === -1) continue;

    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();

    if (key === "user-agent") {
      inWildcardBlock = value === "*";
      continue;
    }

    if (key === "disallow" && inWildcardBlock && value === "/") {
      return true;
    }
  }

  return false;
}

export async function isDisallowedByRobots(target: string): Promise<boolean> {
  try {
    const url = new URL(target);
    const robotsUrl = `${url.protocol}//${url.host}/robots.txt`;

    const response = await fetch(robotsUrl, {
      redirect: "manual",
      signal: AbortSignal.timeout(ROBOTS_TIMEOUT_MS),
      headers: { "User-Agent": FETCHER_USER_AGENT },
    });

    if (!response.ok) return false;

    const text = await response.text();
    if (text.length > ROBOTS_MAX_BYTES) return false;

    return robotsDisallowsAll(text);
  } catch {
    // Fail-open: error jaringan tidak memblokir fetch.
    return false;
  }
}

export async function assertNotBlockedByRobots(target: string): Promise<void> {
  const blocked = await isDisallowedByRobots(target);
  if (blocked) {
    throw new HttpError(
      "JOB_FETCH_FAILED",
      "Situs lowongan tidak mengizinkan pembacaan otomatis. Silakan tempel teks lowongan secara manual.",
    );
  }
}
