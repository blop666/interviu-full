import { randomUUID } from "node:crypto";

import { generateSecMsGecV2 } from "@/lib/providers/tts/edge-drm";
import {
  buildInterviewerSsml,
  EDGE_VOICES,
  estimateMp3DurationSeconds,
} from "@/lib/providers/tts/voices";
import {
  TtsProviderError,
  type TextToSpeechProvider,
  type TtsSynthesisInput,
  type TtsSynthesisResult,
} from "@/lib/providers/tts/types";

const EDGE_ENDPOINT =
  "wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1";
const EDGE_TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const EDGE_ORIGIN = "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold";
const EDGE_CHROMIUM_VERSION = "143.0.3650.75";
const EDGE_SEC_MS_GEC_VERSION = `2-${EDGE_CHROMIUM_VERSION}`;
const EDGE_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0";
const EDGE_OUTPUT_FORMAT = "audio-24khz-48kbitrate-mono-mp3";
const EDGE_TIMEOUT_MS = 15_000;

/**
 * Bentuk WebSocket yang dipakai modul ini.
 *
 * Kita memakai `WebSocket` bawaan Node (undici) - tidak ada paket npm
 * tambahan. Tipenya ditulis manual karena `lib.dom` hanya mengetik
 * konstruktor tanpa opsi header, padahal kita **wajib** mengirim header
 * `Origin`, `User-Agent`, dan `Cookie` agar layanan Edge TTS menerima
 * koneksi.
 */
type EdgeSocketEvent = { data: unknown };

interface EdgeSocket {
  binaryType: string;
  send(data: string): void;
  close(): void;
  addEventListener(
    type: "open" | "message" | "error" | "close",
    listener: (event: EdgeSocketEvent) => void,
  ): void;
}

function createEdgeSocket(
  url: string,
  headers: Record<string, string>,
): EdgeSocket {
  const constructor = (globalThis as { WebSocket?: unknown }).WebSocket;
  if (typeof constructor !== "function") {
    throw new TtsProviderError(
      "edge",
      "WebSocket bawaan Node tidak tersedia (butuh Node 22+).",
    );
  }

  const Socket = constructor as new (
    url: string,
    options: { headers: Record<string, string> },
  ) => EdgeSocket;

  const socket = new Socket(url, { headers });
  socket.binaryType = "arraybuffer";
  return socket;
}

function toBytes(data: unknown): Uint8Array {
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (ArrayBuffer.isView(data)) {
    return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  }
  return new Uint8Array(0);
}

/** Ambil nilai `Path:` dari frame teks Edge. */
function readPath(text: string): string | undefined {
  return /Path:([^\r\n]+)/.exec(text)?.[1];
}

/**
 * Pecah frame biner Edge.
 *
 * Format bingkai Edge: 2 byte panjang header (big endian), header teks
 * (mengandung `Path:audio`), lalu payload audio.
 */
function splitBinaryFrame(frame: Uint8Array): {
  path: string | undefined;
  payload: Uint8Array;
} {
  if (frame.length < 2) return { path: undefined, payload: new Uint8Array(0) };

  const headerLength = (frame[0] << 8) | frame[1];
  const headerText = new TextDecoder().decode(
    frame.subarray(2, Math.min(frame.length, 2 + headerLength)),
  );
  const payload = frame.subarray(2 + headerLength);
  return { path: readPath(headerText), payload };
}

function buildConfigMessage(): string {
  const config = {
    context: {
      synthesis: {
        audio: {
          metadataoptions: {
            sentenceBoundaryEnabled: "false",
            wordBoundaryEnabled: "false",
          },
          outputFormat: EDGE_OUTPUT_FORMAT,
        },
      },
    },
  };

  return (
    "Content-Type:application/json; charset=utf-8\r\n" +
    "Path:speech.config\r\n\r\n" +
    JSON.stringify(config)
  );
}

function buildSsmlMessage(
  requestId: string,
  ssml: string,
  timestamp: string,
): string {
  return (
    `X-RequestId:${requestId}\r\n` +
    "Content-Type:application/ssml+xml\r\n" +
    `X-Timestamp:${timestamp}Z\r\n` +
    "Path:ssml\r\n\r\n" +
    ssml
  );
}

/** Format tanggal gaya JavaScript yang di.node-kan Edge. */
function edgeTimestamp(): string {
  return new Date()
    .toUTCString()
    .replace("GMT", "GMT+0000 (Coordinated Universal Time)");
}

/**
 * Adapter TTS Edge - fallback tanpa kuota (BR-SPCH-002).
 *
 * PERINGATAN: endpoint ini **unofficial** (protokol reverse-engineered).
 * Keputusan memakai protokol ini dicatat di `docs/EXECUTION_LOG.md`
 * (EXEC-010) sesuai aturan allowlist paket di `docs/00_TECH_STACK.md` §3.
 *
 * Audio hanya hidup di memori selama request dan langsung dibuang.
 */
export const edgeTtsProvider: TextToSpeechProvider = {
  name: "edge",

  isConfigured() {
    // Edge TTS tidak butuh kunci API, hanya koneksi jaringan.
    return true;
  },

  async synthesize(input: TtsSynthesisInput): Promise<TtsSynthesisResult> {
    const voice = EDGE_VOICES[input.targetLang];
    const ssml = buildInterviewerSsml(input.text, voice, input.targetLang);
    const requestId = randomUUID().replace(/-/g, "");
    const token = generateSecMsGecV2();

    const url =
      `${EDGE_ENDPOINT}` +
      `?TrustedClientToken=${EDGE_TRUSTED_CLIENT_TOKEN}` +
      `&ConnectionId=${requestId}` +
      `&Sec-MS-GEC=${encodeURIComponent(token)}` +
      `&Sec-MS-GEC-Version=${EDGE_SEC_MS_GEC_VERSION}`;

    const headers: Record<string, string> = {
      Pragma: "no-cache",
      "Cache-Control": "no-cache",
      Origin: EDGE_ORIGIN,
      "User-Agent": EDGE_USER_AGENT,
      "Accept-Language": "en-US,en;q=0.9",
      Cookie: `muid=${randomUUID().replace(/-/g, "").toUpperCase()};`,
    };

    return new Promise<TtsSynthesisResult>((resolve, reject) => {
      const chunks: Uint8Array[] = [];
      let settled = false;
      let socket: EdgeSocket | null = null;

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try {
          socket?.close();
        } catch {
          // diabaikan: socket mungkin sudah tertutup
        }
        reject(new TtsProviderError("edge", "Waktu proses sintesis habis."));
      }, EDGE_TIMEOUT_MS);

      const fail = (reason: string): void => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(new TtsProviderError("edge", reason));
      };

      try {
        socket = createEdgeSocket(url, headers);
      } catch (error) {
        fail(error instanceof Error ? error.message : "Gagal membuka koneksi.");
        return;
      }

      socket.addEventListener("open", () => {
        const timestamp = edgeTimestamp();
        try {
          socket?.send(buildConfigMessage());
          socket?.send(buildSsmlMessage(requestId, ssml, timestamp));
        } catch (error) {
          fail(
            error instanceof Error ? error.message : "Gagal mengirim permintaan.",
          );
        }
      });

      socket.addEventListener("message", (event: EdgeSocketEvent) => {
        if (typeof event.data === "string") {
          const path = readPath(event.data);
          if (path === "turn.end") {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            try {
              socket?.close();
            } catch {
              // diabaikan: socket sudah menutup diri
            }

            const totalLength = chunks.reduce(
              (sum, chunk) => sum + chunk.length,
              0,
            );
            if (totalLength === 0) {
              reject(new TtsProviderError("edge", "Layanan tidak mengirim audio."));
              return;
            }

            const audio = new Uint8Array(totalLength);
            let offset = 0;
            for (const chunk of chunks) {
              audio.set(chunk, offset);
              offset += chunk.length;
            }

            resolve({
              audio,
              contentType: "audio/mpeg",
              durationSeconds: estimateMp3DurationSeconds(totalLength),
              provider: "edge",
            });
          }
          return;
        }

        const { path, payload } = splitBinaryFrame(toBytes(event.data));
        if (path === "audio" && payload.length > 0) {
          chunks.push(payload);
        }
      });

      socket.addEventListener("error", () => {
        fail("Koneksi ke layanan TTS gagal.");
      });

      socket.addEventListener("close", () => {
        if (!settled) {
          fail("Koneksi ditutup sebelum audio selesai diterima.");
        }
      });
    });
  },
};
