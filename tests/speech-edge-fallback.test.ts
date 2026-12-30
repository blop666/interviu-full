import { afterEach, describe, expect, it, vi } from "vitest";

import { edgeTtsProvider } from "@/lib/providers/tts/edge";

type Listener = (event: unknown) => void;

/** Bentuk frame biner Edge: 2 byte panjang header + header + payload. */
function buildAudioFrame(payload: Uint8Array): Uint8Array {
  const header = new TextEncoder().encode("Path:audio\r\n");
  const frame = new Uint8Array(2 + header.length + payload.length);
  frame[0] = (header.length >> 8) & 0xff;
  frame[1] = header.length & 0xff;
  frame.set(header, 2);
  frame.set(payload, 2 + header.length);
  return frame;
}

/**
 * WebSocket palsu yang meniru perilaku Edge:
 * - host `msedgeservices` selalu gagal (error lalu close 1006),
 * - host `bing` mengirim satu frame audio lalu `Path:turn.end`.
 */
class FakeEdgeSocket {
  binaryType = "blob";
  private readonly listeners = new Map<string, Listener[]>();

  constructor(readonly url: string) {
    const failing = url.includes("msedgeservices");
    setTimeout(() => {
      if (failing) {
        this.emit("error", {});
        this.emit("close", { code: 1006, reason: "" });
        return;
      }
      this.emit("open", {});
      setTimeout(() => {
        this.emit("message", {
          data: buildAudioFrame(new Uint8Array([1, 2, 3, 4, 5])),
        });
        this.emit("message", { data: "Path:turn.end" });
      }, 0);
    }, 0);
  }

  addEventListener(type: string, listener: Listener): void {
    const list = this.listeners.get(type) ?? [];
    list.push(listener);
    this.listeners.set(type, list);
  }

  emit(type: string, event: unknown): void {
    for (const listener of this.listeners.get(type) ?? []) listener(event);
  }

  send(): void {
    // diam-diam: frame config + ssml tidak perlu diperiksa di unit test
  }

  close(): void {
    // tidak ada resource sungguhan untuk dilepas
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("fallback host TTS Edge", () => {
  it("berpindah ke host kedua ketika host pertama gagal", async () => {
    vi.stubGlobal("WebSocket", FakeEdgeSocket);
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    const result = await edgeTtsProvider.synthesize({
      text: "Tell me about yourself.",
      targetLang: "en-US",
      purpose: "question",
    });

    expect(result.provider).toBe("edge");
    expect(result.audio.length).toBe(5);
    expect(result.contentType).toBe("audio/mpeg");
  });

  it("mencatat diagnosa host yang gagal tanpa membocorkan URL atau token", async () => {
    vi.stubGlobal("WebSocket", FakeEdgeSocket);
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);

    await edgeTtsProvider.synthesize({
      text: "Tell me about yourself.",
      targetLang: "en-US",
      purpose: "question",
    });

    expect(log).toHaveBeenCalledWith(
      "[interviu] TTS Edge gagal, mencoba host lain",
      expect.objectContaining({
        provider: "edge",
        endpointId: "msedge",
        stage: "handshake",
        code: 1006,
      }),
    );

    const payload = JSON.stringify(log.mock.calls);
    expect(payload).not.toContain("wss://");
    expect(payload).not.toContain("Sec-MS-GEC");
    expect(payload).not.toContain("muid");
    expect(payload).not.toContain("Tell me about yourself.");
  });
});
