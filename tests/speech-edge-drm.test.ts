import { describe, expect, it } from "vitest";

import {
  buildEdgeTokenSalt,
  generateSecMsGecV2,
} from "@/lib/providers/tts/edge-drm";

/**
 * Vektor acuan dari implementasi upstream `rany2/edge-tts` (Python).
 *
 * Token harus identik byte-per-byte; kalau tidak, layanan TTS Edge akan
 * menolak koneksi dengan 401/403 dan seluruh fallback TTS mati.
 */
const FIXED_TIMESTAMP = 1_767_225_600;
const EXPECTED_SALT = "1341169920000000006A5AA1D4EAFF4E9FB37E23D68491D6F4";
const EXPECTED_TOKEN =
  "723A6EBC411B23BB-214991EA6B1E401F3D777A699DDDEE75E29740EA7A5DCD1007366FA1090DD267";

describe("token Sec-MS-GEC Edge TTS", () => {
  it("membangun salt yang sama dengan upstream", () => {
    expect(buildEdgeTokenSalt(FIXED_TIMESTAMP)).toBe(EXPECTED_SALT);
  });

  it("menghasilkan token v2 yang sama dengan upstream", () => {
    expect(generateSecMsGecV2(FIXED_TIMESTAMP)).toBe(EXPECTED_TOKEN);
 });

  it("memotong waktu ke kelipatan 5 menit", () => {
    // Selisih < 300 detik harus menghasilkan salt yang sama.
    expect(buildEdgeTokenSalt(FIXED_TIMESTAMP + 120)).toBe(EXPECTED_SALT);
    expect(buildEdgeTokenSalt(FIXED_TIMESTAMP + 300)).not.toBe(EXPECTED_SALT);
  });

  it("selalu berbentuk <16 hex>-<64 hex>", () => {
    const token = generateSecMsGecV2();
    expect(token).toMatch(/^[0-9A-F]{16}-[0-9A-F]{64}$/);
  });
});
