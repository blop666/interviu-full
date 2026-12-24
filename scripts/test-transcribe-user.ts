import { readFileSync } from "node:fs";
import { config } from "dotenv";
config({ path: [".env.local", ".env"] });

const { transcribeSpeech } = await import("../lib/providers/stt");

async function main() {
  const audio = new Uint8Array(readFileSync("tests/fixtures/testing.mp4"));
  console.log("Audio bytes:", audio.length);
  const result = await transcribeSpeech({
    audio,
    mimeType: "audio/mp4",
    targetLang: "en-US",
  });
  console.log("Transkripsi berhasil!");
  console.log("Transkrip:", result.transcript);
  console.log("Keyakinan:", result.confidence);
  console.log("Durasi:", result.durationSeconds, "detik");
  console.log("Provider:", result.provider);
}

main().catch((err) => {
  console.error("Transkripsi gagal:", err);
  process.exit(1);
});
