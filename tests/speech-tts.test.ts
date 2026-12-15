import { describe, expect, it } from "vitest";

import {
  AZURE_VOICES,
  buildInterviewerSsml,
  EDGE_VOICES,
  escapeSsmlText,
  estimateMp3DurationSeconds,
  INTERVIEWER_PROSODY,
} from "@/lib/providers/tts/voices";

describe("pemetaan voice per bahasa", () => {
  it("memetakan ketiga bahasa ke voice Edge yang sudah diverifikasi", () => {
    expect(EDGE_VOICES["en-US"]).toBe("en-US-AndrewNeural");
    expect(EDGE_VOICES["de-DE"]).toBe("de-DE-ConradNeural");
    expect(EDGE_VOICES["ja-JP"]).toBe("ja-JP-KeitaNeural");
  });

  it("memakai voice Azure yang berbeda untuk bahasa Jepang (K-2)", () => {
    // Katalog Edge tidak punya ja-JP-DaichiNeural; Azure tetap
    // memakainya karena katalog Azure lengkap.
    expect(AZURE_VOICES["ja-JP"]).toBe("ja-JP-DaichiNeural");
    expect(EDGE_VOICES["ja-JP"]).not.toBe(AZURE_VOICES["ja-JP"]);
  });

  it("memakai jenis kelamin voice yang konsisten lintas bahasa", () => {
    const male = ["Andrew", "Conrad", "Keita", "Daichi"];
    for (const voice of [
      ...Object.values(EDGE_VOICES),
      ...Object.values(AZURE_VOICES),
    ]) {
      expect(male.some((part) => voice.includes(part))).toBe(true);
    }
  });
});

describe("SSML interviewer", () => {
  it("meng-escape karakter XML", () => {
    expect(escapeSsmlText("a & b < c > d")).toBe(
      "a &amp; b &lt; c &gt; d",
    );
    expect(escapeSsmlText(`"kutip" 'kutip'`)).toBe(
      "&quot;kutip&quot; &apos;kutip&apos;",
    );
  });

  it("menyertakan prosodi interviewer yang lambat dan rendah", () => {
    const ssml = buildInterviewerSsml(
      "Tell me about yourself.",
      EDGE_VOICES["en-US"],
      "en-US",
    );
    expect(ssml).toContain("xml:lang='en-US'");
    expect(ssml).toContain("<voice name='en-US-AndrewNeural'>");
    expect(ssml).toContain(`rate='${INTERVIEWER_PROSODY.rate}'`);
    expect(ssml).toContain(`pitch='${INTERVIEWER_PROSODY.pitch}'`);
    expect(ssml).toContain("Tell me about yourself.");
  });

  it("tidak pernah membiarkan teks mentah merusak XML", () => {
    const ssml = buildInterviewerSsml(
      "</voice></speak><script>alert(1)</script>",
      EDGE_VOICES["en-US"],
      "en-US",
    );
    expect(ssml).not.toContain("<script>");
    expect(ssml).toContain("&lt;script&gt;");
  });
});

describe("estimasi durasi MP3", () => {
  it("menghitung durasi dari bitrate CBR 48 kbps", () => {
    // 48 kbps = 6 000 byte/detik.
    expect(estimateMp3DurationSeconds(6000)).toBe(1);
    expect(estimateMp3DurationSeconds(12_000)).toBe(2);
  });

  it("mengembalikan nol untuk audio kosong", () => {
    expect(estimateMp3DurationSeconds(0)).toBe(0);
  });
});
