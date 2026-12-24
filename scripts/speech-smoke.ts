/**
 * Smoke test untuk penyedia suara (FR-OPS-BE-004, Batch 3).
 *
 * Menjawab lima pertanyaan:
 *  1. Apakah token `Sec-MS-GEC` Edge TTS bisa dibuat?
 *  2. Apakah sintesis suara Edge benar-benar mengembalikan MP3 yang
 *     valid untuk ketiga bahasa?
 *  3. Apakah Groq Whisper bisa mentranskripsi file WebM/Opus?
 *  4. Berapa lama waktu jawabnya (batas kuota free tier Groq)?
 *  5. Apakah adapter Azure benar-benar "dorman" (tidak dipakai) saat
 *     kuncinya kosong?
 *
 * Jalankan: `npm run speech:smoke`
 * Exit code 0 hanya bila langkah 1-3 lolos.
 *
 * PENTING: skrip ini memakai adapter **produksi** (`lib/providers/*`),
 * bukan implementasi terpisah, supaya hasil smoke test benar-benar
 * mencerminkan yang dipakai pengguna.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { config as loadEnvFile } from "dotenv";

loadEnvFile({ path: [".env.local", ".env"] });

const { env, isAzureSpeechConfigured, isGroqConfigured } = await import(
  "../lib/env"
);
const { generateSecMsGecV2 } = await import("../lib/providers/tts/edge-drm");
const { synthesizeSpeech } = await import("../lib/providers/tts");
const { transcribeSpeech } = await import("../lib/providers/stt");

const PLAY = process.argv.includes("--play");

type SmokeStep = {
  name: string;
  ok: boolean;
  detail: string;
};

const steps: SmokeStep[] = [];

function record(step: SmokeStep): void {
  steps.push(step);
  const marker = step.ok ? "PASS" : "FAIL";
  console.log(`[${marker}] ${step.name}`);
  console.log(`       ${step.detail}`);
}

/** MP3 selalu diawali frame sinkron MPEG (0xFF 0xFB/0xFA/0xF3/0xF2). */
function looksLikeMp3(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  if (bytes[0] !== 0xff) return false;
  const second = bytes[1] & 0xe0;
  return second === 0xe0;
}

async function main(): Promise<void> {
  console.log("InterviU — Smoke test suara (Batch 3)\n");

  // 1. Token DRM Edge
  {
    const token = generateSecMsGecV2();
    const ok = /^[0-9A-F]{16}-[0-9A-F]{64}$/.test(token);
    record({
      name: "Token Sec-MS-GEC Edge",
      ok,
      detail: ok ? `token=${token.slice(0, 23)}...` : `token tidak valid: ${token}`,
    });
  }

  // 2. Sintesis suara per bahasa
  for (const lang of ["en-US", "de-DE", "ja-JP"] as const) {
    const text =
      lang === "en-US"
        ? "Tell me about yourself."
        : lang === "de-DE"
          ? "Erzählen Sie mir von sich."
          : "自己紹介をお願いします。";

    const started = Date.now();
    try {
      const result = await synthesizeSpeech({
        text,
        targetLang: lang,
        purpose: "question",
      });
      const ok = result.audio.length > 0 && looksLikeMp3(result.audio);
      record({
        name: `Sintesis suara ${lang}`,
        ok,
        detail: `provider=${result.provider} bytes=${result.audio.length} durasi=${result.durationSeconds}s waktu=${Date.now() - started}ms mp3=${looksLikeMp3(result.audio)}`,
      });
      if (PLAY && ok) {
        const outPath = join(tmpdir(), `interviu-smoke-${lang}.mp3`);
        writeFileSync(outPath, result.audio);
        console.log(`       [play] disimpan: ${outPath}`);
        try {
          if (process.platform === "win32") {
            execFileSync("cmd.exe", ["/c", "start", '""', outPath]);
          } else if (process.platform === "darwin") {
            execFileSync("open", [outPath]);
          } else {
            execFileSync("xdg-open", [outPath]);
          }
        } catch (playErr) {
          console.warn(
            `       [play] gagal memutar otomatis: ${playErr instanceof Error ? playErr.message : "unknown"}`,
          );
        }
      }
    } catch (error) {
      record({
        name: `Sintesis suara ${lang}`,
        ok: false,
        detail: `gagal: ${error instanceof Error ? error.message : "unknown"}`,
      });
    }
  }

  // 3. Transkripsi Groq (fixture WebM/Opus di repo)
  {
    const fixturePath = join(process.cwd(), "tests", "fixtures", "sample-speech.webm");
    try {
      const audio = new Uint8Array(readFileSync(fixturePath));
      const started = Date.now();
      const result = await transcribeSpeech({
        audio,
        mimeType: "audio/webm",
        targetLang: "en-US",
      });
      const ok = result.transcript.length > 0;
      record({
        name: "Transkripsi Groq Whisper (WebM/Opus)",
        ok,
        detail: `provider=${result.provider} durasi=${result.durationSeconds}s keyakinan=${result.confidence} waktu=${Date.now() - started}ms transkrip="${result.transcript.slice(0, 90)}"`,
      });
    } catch (error) {
      record({
        name: "Transkripsi Groq Whisper (WebM/Opus)",
        ok: false,
        detail: `gagal: ${error instanceof Error ? error.message : "unknown"}`,
      });
    }
  }

  // 4. Status adapter yang "dorman"
  {
    const azure = isAzureSpeechConfigured();
    const groq = isGroqConfigured();
    record({
      name: "Status adapter",
      ok: groq,
      detail: `groq=${groq ? "siap" : "belum diisi"} azure=${azure ? "siap" : "belum diisi (dorman)"}`,
    });
  }

  const failed = steps.filter((step) => !step.ok);
  console.log(
    `\nRingkasan: ${steps.length - failed.length}/${steps.length} langkah lolos.`,
  );

  if (failed.length > 0) {
    console.log(
      `LANGKAH GAGAL: ${failed.map((step) => step.name).join(", ")}`,
    );
    process.exit(1);
  }

  console.log(`Mode demo: ${env.DEMO_ONLY ? "aktif" : "tidak"}`);
}

await main();
