import { describe, expect, it } from "vitest";

import { EDGE_TRUSTED_CLIENT_TOKEN } from "@/lib/providers/tts/edge-drm";
import {
  buildEdgeHeaders,
  buildEdgeRequestUrl,
  EDGE_ENDPOINTS,
} from "@/lib/providers/tts/edge";

const GEC_TOKEN =
  "723A6EBC411B23BB-214991EA6B1E401F3D777A699DDDEE75E29740EA7A5DCD1007366FA1090DD267";
const REQUEST_ID = "0123456789abcdef0123456789abcdef";

describe("daftar endpoint TTS Edge", () => {
  it("mempakai dua host berbeda sebagai fallback berurutan", () => {
    expect(EDGE_ENDPOINTS.map((endpoint) => endpoint.id)).toEqual([
      "msedge",
      "bing",
    ]);
    expect(new Set(EDGE_ENDPOINTS.map((endpoint) => endpoint.host)).size).toBe(
      EDGE_ENDPOINTS.length,
    );
  });

  it("memakai parameter token yang sesuai dengan hostnya", () => {
    expect(EDGE_ENDPOINTS[0].tokenParam).toBe("Ocp-Apim-Subscription-Key");
    expect(EDGE_ENDPOINTS[1].tokenParam).toBe("TrustedClientToken");
  });

  it("menyelaraskan versi GEC dengan major User-Agent", () => {
    for (const endpoint of EDGE_ENDPOINTS) {
      const major = /Chrome\/(\d+)\./.exec(endpoint.userAgent)?.[1];
      expect(major, endpoint.id).toBeDefined();
      expect(endpoint.secMsGecVersion.startsWith(`2-${major}.`)).toBe(true);
    }
  });
});

describe("URL handshake Edge", () => {
  it("menyusun URL host baru dengan Ocp-Apim-Subscription-Key", () => {
    const url = buildEdgeRequestUrl(EDGE_ENDPOINTS[0], REQUEST_ID, GEC_TOKEN);

    expect(
      url.startsWith(
        "wss://api.msedgeservices.com/tts/cognitiveservices/websocket/v1?",
      ),
    ).toBe(true);
    expect(url).toContain(
      `Ocp-Apim-Subscription-Key=${EDGE_TRUSTED_CLIENT_TOKEN}`,
    );
    expect(url).toContain(`ConnectionId=${REQUEST_ID}`);
    expect(url).toContain(`Sec-MS-GEC=${encodeURIComponent(GEC_TOKEN)}`);
    expect(url).toContain("Sec-MS-GEC-Version=2-155.0.4283.45");
  });

  it("menyusun URL host lama dengan TrustedClientToken", () => {
    const url = buildEdgeRequestUrl(EDGE_ENDPOINTS[1], REQUEST_ID, GEC_TOKEN);

    expect(
      url.startsWith(
        "wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?",
      ),
    ).toBe(true);
    expect(url).toContain(`TrustedClientToken=${EDGE_TRUSTED_CLIENT_TOKEN}`);
    expect(url).toContain("Sec-MS-GEC-Version=2-143.0.3650.75");
  });

  it("tidak pernah menaruh token klien tepercaya di header", () => {
    for (const endpoint of EDGE_ENDPOINTS) {
      const serialized = JSON.stringify(buildEdgeHeaders(endpoint));
      expect(serialized, endpoint.id).not.toContain(EDGE_TRUSTED_CLIENT_TOKEN);
    }
  });
});

describe("header handshake Edge", () => {
  it("mengirim Origin, User-Agent Chromium, dan cookie muid", () => {
    const headers = buildEdgeHeaders(EDGE_ENDPOINTS[0]);

    expect(headers.Origin).toBe(
      "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
    );
    expect(headers["User-Agent"]).toContain("Chrome/155.");
    expect(headers["User-Agent"]).toContain("Edg/155.");
    expect(headers.Cookie).toMatch(/^muid=[0-9A-F]{32};$/);
    expect(headers["Cache-Control"]).toBe("no-cache");
    expect(headers.Pragma).toBe("no-cache");
  });

  it("memakai User-Agent versi Chromium yang sesuai endpointnya", () => {
    expect(buildEdgeHeaders(EDGE_ENDPOINTS[1])["User-Agent"]).toContain(
      "Chrome/143.",
    );
  });
});
