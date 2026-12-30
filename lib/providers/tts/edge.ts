import { randomUUID } from "node:crypto";

import {
  EDGE_TRUSTED_CLIENT_TOKEN,
  generateSecMsGecV2,
} from "@/lib/providers/tts/edge-drm";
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

const EDGE_ORIGIN = "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold";
const EDGE_OUTPUT_FORMAT = "audio-24khz-48kbitrate-mono-mp3";

/**
 * Batas waktu per percobaan (satu host).
 *
 * Dua percobaan x 12 detik = 24 detik, masih di bawah `maxDuration = 45`
 * milik route TTS, jadi route tidak sempat dibunuh Vercel.
 */
const EDGE_ATTEMPT_TIMEOUT_MS = 12_000;

/**
 * Jeda tunggu sebelum menyerah pada event `error` tanpa `close`.
 *
 * Di WebSocket bawaan Node, event `error` selalu datang lebih dulu dan
 * **tidak** membawa detail apa pun; event `close` baru membawa kode
 * penutup (mis. 1006) yang justru paling berguna untuk diagnosa.
 */
const EDGE_ERROR_GRACE_MS = 1_500;

export type EdgeEndpointId = "msedge" | "bing";

/**
 * Satu host Edge TTS + parameter strukturnya.
 *
 * `host` disimpan terpisah dari `baseUrl` supaya log diagnosa bisa
 * menyebut host tanpa pernah membocorkan query string (yang memuat
 * token klien tepercaya).
 */
export type EdgeEndpoint = {
  id: EdgeEndpointId;
  /** Host saja - aman untuk dicatat di log. */
  host: string;
  /** URL dasar tanpa query string. */
  baseUrl: string;
  /** Nama parameter query yang membawa token klien tepercaya. */
  tokenParam: "Ocp-Apim-Subscription-Key" | "TrustedClientToken";
  /** Nilai header `Sec-MS-GEC-Version`. */
  secMsGecVersion: string;
  /** User-Agent Chromium yang cocok dengan versi GEC di atas. */
  userAgent: string;
};

function buildEdgeUserAgent(chromiumMajor: string): string {
  return (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
    `(KHTML, like Gecko) Chrome/${chromiumMajor}.0.0.0 Safari/537.36 ` +
    `Edg/${chromiumMajor}.0.0.0`
  );
}

/**
 * Daftar host Edge TTS yang dicoba berurutan.
 *
 * Kenapa dua host? Pengukuran produksi (EXEC-024) menunjukkan layanan
 * menolak sekitar 42% koneksi, tetapi tidak pernah menolak kedua host
 * sekaligus (0 dari 20 putaran gagal ganda). Dua host memakai token GEC
 * yang sama karena token v2 tidak bergantung pada versi Chromium.
 *
 * Urutan: `msedge` (host Edge terbaru, CDN Akamai) lalu `bing` (host
 * consumer lama). Keduanya dipakai sebagai fallback berurutan, bukan
 * paralel, supaya kuota koneksi tetap dijaga.
 */
export const EDGE_ENDPOINTS: readonly EdgeEndpoint[] = [
  {
    id: "msedge",
    host: "api.msedgeservices.com",
    baseUrl: "wss://api.msedgeservices.com/tts/cognitiveservices/websocket/v1",
    tokenParam: "Ocp-Apim-Subscription-Key",
    secMsGecVersion: "2-155.0.4283.45",
    userAgent: buildEdgeUserAgent("155"),
  },
  {
    id: "bing",
    host: "speech.platform.bing.com",
    baseUrl:
      "wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1",
    tokenParam: "TrustedClientToken",
    secMsGecVersion: "2-143.0.3650.75",
    userAgent: buildEdgeUserAgent("143"),
  },
];

/**
 * Bangun URL handshake Edge.
 *
 * Token GEC dibuat baru untuk setiap percobaan karena isinya memuat
 * timestamp; token usang membuat layanan menolak koneksi.
 */
export function buildEdgeRequestUrl(
  endpoint: EdgeEndpoint,
  requestId: string,
  gecToken: string,
): string {
  return (
    `${endpoint.baseUrl}` +
    `?${endpoint.tokenParam}=${EDGE_TRUSTED_CLIENT_TOKEN}` +
    `&ConnectionId=${requestId}` +
    `&Sec-MS-GEC=${encodeURIComponent(gecToken)}` +
    `&Sec-MS-GEC-Version=${endpoint.secMsGecVersion}`
  );
}

/**
 * Header wajib Edge TTS.
 *
 * Tanpa `Origin` + `User-Agent` Chromium + `Cookie: muid=...`, layanan
 * menolak handshake.
 */
export function buildEdgeHeaders(
  endpoint: EdgeEndpoint,
): Record<string, string> {
  return {
    Pragma: "no-cache",
    "Cache-Control": "no-cache",
    Origin: EDGE_ORIGIN,
    "User-Agent": endpoint.userAgent,
    "Accept-Language": "en-US,en;q=0.9",
    Cookie: `muid=${randomUUID().replace(/-/g, "").toUpperCase()};`,
  };
}

/**
 * Bentuk WebSocket yang dipakai modul ini.
 *
 * Kita memakai `WebSocket` bawaan Node (undici) - tidak ada paket npm
 * tambahan. Tipenya ditulis manual karena `lib.dom` hanya mengetik
 * konstruktor tanpa opsi header, padahal kita wajib mengirim header
 * `Origin`, `User-Agent`, dan `Cookie` agar layanan Edge TTS menerima
 * koneksi.
 */
type EdgeSocketEvent = {
  data?: unknown;
  code?: number;
  reason?: string;
  wasClean?: boolean;
  error?: unknown;
};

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
  // WAJIB diset sebelum frame pertama diterima; kalau tidak, payload
  // audio yang tiba pertama kali tidak terbaca (0 byte).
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

/** Format tanggal gaya JavaScript yang di-node-kan Edge. */
function edgeTimestamp(): string {
  return new Date()
    .toUTCString()
    .replace("GMT", "GMT+0000 (Coordinated Universal Time)");
}

/** Tahap kegagalan - dipakai log diagnosa server. */
export type EdgeFailureStage = "koneksi" | "handshake" | "aliran" | "waktu";

const FAILURE_MESSAGES: Record<EdgeFailureStage, string> = {
  koneksi: "Gagal membuka koneksi ke layanan TTS.",
  handshake: "Layanan TTS menolak handshake.",
  aliran: "Koneksi TTS terputus sebelum audio selesai.",
  waktu: "Waktu proses sintesis habis.",
};

/**
 * Bersihkan alasan penutup WebSocket supaya aman dilog.
 *
 * Hanya karakter cetak ASCII yang boleh lewat, maksimal 120 karakter.
 */
function sanitizeCloseReason(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.replace(/[^\x20-\x7E]/g, " ").trim();
  if (!cleaned) return undefined;
  return cleaned.slice(0, 120);
}

/**
 * Satu percobaan sintesis pada satu host.
 *
 * Melempar `TtsProviderError` dengan diagnosa (tahap + kode penutup)
 * supaya caller bisa mencatat detail tanpa membocorkan URL/cookie.
 */
async function synthesizeWithEndpoint(
  endpoint: EdgeEndpoint,
  ssml: string,
) {
  const requestId = randomUUID().replace(/-/g, "");
  const url = buildEdgeRequestUrl(endpoint, requestId, generateSecMsGecV2());
  const headers = buildEdgeHeaders(endpoint);

  return new Promise<Uint8Array>((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    let settled = false;
    let opened = false;
    let socket: EdgeSocket | null = null;
    let errorGraceTimer: ReturnType<typeof setTimeout> | undefined;

    const closeSocket = () => {
      try {
        socket?.close();
      } catch {
        // diabaikan: socket mungkin sudah tertutup
      }
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      closeSocket();
      reject(
        new TtsProviderError("edge", FAILURE_MESSAGES.waktu, {
          endpointId: endpoint.id,
          stage: "waktu",
        }),
      );
    }, EDGE_ATTEMPT_TIMEOUT_MS);

    const fail = (
      stage: EdgeFailureStage,
      extra: { code?: number; reason?: string } = {},
    ): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (errorGraceTimer) clearTimeout(errorGraceTimer);
      closeSocket();
      reject(
        new TtsProviderError("edge", FAILURE_MESSAGES[stage], {
          endpointId: endpoint.id,
          stage,
          ...extra,
        }),
      );
    };

    try {
      socket = createEdgeSocket(url, headers);
    } catch (error) {
      clearTimeout(timer);
      settled = true;
      reject(
        error instanceof TtsProviderError
          ? error
          : new TtsProviderError(
              "edge",
              error instanceof Error
                ? error.message
                : "Gagal membuka koneksi.",
              { endpointId: endpoint.id, stage: "koneksi" },
            ),
      );
      return;
    }

    socket.addEventListener("open", () => {
      opened = true;
      const timestamp = edgeTimestamp();
      try {
        socket?.send(buildConfigMessage());
        socket?.send(buildSsmlMessage(requestId, ssml, timestamp));
      } catch {
        fail("aliran");
      }
    });

    socket.addEventListener("message", (event: EdgeSocketEvent) => {
      if (typeof event.data === "string") {
        const path = readPath(event.data);
        if (path === "turn.end") {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          closeSocket();

          const totalLength = chunks.reduce(
            (sum, chunk) => sum + chunk.length,
            0,
          );
          if (totalLength === 0) {
            reject(
              new TtsProviderError(
                "edge",
                "Layanan tidak mengirim audio.",
                { endpointId: endpoint.id, stage: "aliran" },
              ),
            );
            return;
          }

          const audio = new Uint8Array(totalLength);
          let offset = 0;
          for (const chunk of chunks) {
            audio.set(chunk, offset);
            offset += chunk.length;
          }

          resolve(audio);
        }
        return;
      }

      const { path, payload } = splitBinaryFrame(toBytes(event.data));
      if (path === "audio" && payload.length > 0) {
        chunks.push(payload);
      }
    });

    // Event `error` di WebSocket bawaan Node tidak membawa detail
    // berguna (hanya `TypeError` kosong). Jadi event ini **tidak** langsung
    // menutup percobaan: tunggu sebentar event `close` yang membawa kode
    // penutup, baru menyerah kalau `close` tidak pernah datang.
    socket.addEventListener("error", () => {
      if (settled) return;
      errorGraceTimer = setTimeout(() => {
        fail(opened ? "aliran" : "handshake");
      }, EDGE_ERROR_GRACE_MS);
    });

    socket.addEventListener("close", (event: EdgeSocketEvent) => {
      if (settled) return;
      const code = typeof event.code === "number" ? event.code : undefined;
      const reason = sanitizeCloseReason(event.reason);
      fail(opened ? "aliran" : "handshake", { code, reason });
    });
  });
}

/**
 * Adapter TTS Edge - fallback tanpa kuota (BR-SPCH-002).
 *
 * PERINGATAN: endpoint ini unofficial (protokol reverse-engineered).
 * Keputusan memakai protokol ini dicatat di `docs/EXECUTION_LOG.md`
 * (EXEC-010) sesuai aturan allowlist paket di `docs/00_TECH_STACK.md` 3.
 *
 * Dua host dicoba berurutan supaya satu host yang sedangarat tidak
 * mematikan seluruh layanan suara.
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

    let lastError: TtsProviderError | null = null;

    for (const endpoint of EDGE_ENDPOINTS) {
      try {
        const audio = await synthesizeWithEndpoint(endpoint, ssml);
        return {
          audio,
          contentType: "audio/mpeg",
          durationSeconds: estimateMp3DurationSeconds(audio.length),
          provider: "edge",
        };
      } catch (error) {
        const failure =
          error instanceof TtsProviderError
            ? error
            : new TtsProviderError(
                "edge",
                error instanceof Error
                  ? error.message
                  : "Kesalahan tidak diketahui.",
                { endpointId: endpoint.id, stage: "koneksi" },
              );
        lastError = failure;
        // Diagnosa aman: id host + tahap + kode penutup. Token, cookie,
        // query URL, dan teks pertanyaan tidak pernah ikut dicatat.
        console.error("[interviu] TTS Edge gagal, mencoba host lain", {
          provider: "edge",
          endpointId: failure.diagnostics.endpointId ?? endpoint.id,
          stage: failure.diagnostics.stage ?? "tidak diketahui",
          code: failure.diagnostics.code ?? null,
          reason: failure.diagnostics.reason ?? null,
        });
      }
    }

    throw (
      lastError ??
      new TtsProviderError("edge", "Layanan TTS Edge tidak dapat dijangkau.")
    );
  },
};
