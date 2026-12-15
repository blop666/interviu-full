import { describe, expect, it } from "vitest";

import { robotsDisallowsAll } from "@/lib/security/robots";

describe("robotsDisallowsAll", () => {
  it("menolak situs dengan User-agent * dan Disallow /", () => {
    const robots = [
      "User-agent: *",
      "Disallow: /",
    ].join("\n");
    expect(robotsDisallowsAll(robots)).toBe(true);
  });

  it("mengizinkan Disallow per-path", () => {
    const robots = [
      "User-agent: *",
      "Disallow: /admin",
    ].join("\n");
    expect(robotsDisallowsAll(robots)).toBe(false);
  });

  it("mengabaikan baris komentar", () => {
    const robots = [
      "# Disallow: /",
      "User-agent: *",
      "Disallow: /jobs",
    ].join("\n");
    expect(robotsDisallowsAll(robots)).toBe(false);
  });

  it("mengabaikan blok user-agent selain wildcard", () => {
    const robots = [
      "User-agent: InterviU-JobFetcher",
      "Disallow: /",
    ].join("\n");
    expect(robotsDisallowsAll(robots)).toBe(false);
  });

  it("mengizinkan robots.txt kosong", () => {
    expect(robotsDisallowsAll("")).toBe(false);
  });
});
