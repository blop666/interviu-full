import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Penjaga BR-SPCH-004: audio **tidak pernah** boleh disimpan.
 *
 * Aturan ini dijaga secara otomatis (bukan hanya lewat dokumentasi)
 * supaya regresi ketahuan saat `npm test` berjalan.
 */

const REPO_ROOT = process.cwd();

/** Direktori yang boleh menangani audio. Tidak boleh menulis ke disk. */
const GUARDED_DIRS = [
  "lib/providers/stt",
  "lib/providers/tts",
  "lib/providers/pronunciation",
  "lib/speech",
  "app/api/speech",
];

function listSourceFiles(dir: string): string[] {
  const absolute = join(REPO_ROOT, dir);
  const out: string[] = [];

  for (const entry of readdirSync(absolute)) {
    const full = join(absolute, entry);
    if (statSync(full).isDirectory()) {
      out.push(...listSourceFiles(join(dir, entry)));
      continue;
    }
    if (/\.(ts|tsx)$/.test(entry)) {
      out.push(full);
    }
  }

  return out;
}

describe("penjaga penyimpanan audio", () => {
  it("menemukan berkas sumber yang harus diawasi", () => {
    const files = GUARDED_DIRS.flatMap((dir) => listSourceFiles(dir));
    expect(files.length).toBeGreaterThan(5);
  });

  it("tidak mengimpor modul sistem berkas di jalur audio", () => {
    for (const file of GUARDED_DIRS.flatMap((dir) => listSourceFiles(dir))) {
      const source = readFileSync(file, "utf8");
      expect(source, file).not.toMatch(/from\s+["']node:fs["']/);
      expect(source, file).not.toMatch(/from\s+["']fs["']/);
      expect(source, file).not.toMatch(/from\s+["']node:fs\/promises["']/);
      expect(source, file).not.toMatch(/require\(["']fs["']\)/);
    }
  });

  it("tidak pernah menulis berkas di jalur audio", () => {
    const forbidden = [
      "writeFile",
      "writeFileSync",
      "createWriteStream",
      "appendFile",
      "mkdir(",
      "copyFile",
      "unlink(",
    ];

    for (const file of GUARDED_DIRS.flatMap((dir) => listSourceFiles(dir))) {
      const source = readFileSync(file, "utf8");
      for (const pattern of forbidden) {
        expect(source.includes(pattern), `${file} memakai ${pattern}`).toBe(false);
      }
    }
  });

  it("tidak punya kolom audio di skema database", () => {
    const schema = readFileSync(join(REPO_ROOT, "lib/db/schema.ts"), "utf8");
    // Tidak boleh ada kolom yang menyimpan audio / berkas rekaman.
    expect(schema).not.toMatch(/audio(Bytes|Data|Blob|Url|Path)?\s*:/i);
    expect(schema).not.toMatch(/recording/i);
    expect(schema).not.toMatch(/bytea/i);
  });

  it("menyimpan skor pengucapan sebagai metadata, bukan media", () => {
    const schema = readFileSync(join(REPO_ROOT, "lib/db/schema.ts"), "utf8");
    const block = schema.slice(
      schema.indexOf("pronunciation_results"),
      schema.indexOf("pronunciation_results") + 3000,
    );
    expect(block).toContain("words");
    expect(block).toContain("accuracyScore");
    expect(block).not.toMatch(/audio/i);
  });
});
