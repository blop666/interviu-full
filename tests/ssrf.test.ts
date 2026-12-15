import { describe, expect, it } from "vitest";

import {
  decodeEntities,
  htmlToPlainText,
  isSafePublicIp,
} from "@/lib/security/ssrf";

describe("isSafePublicIp", () => {
  it("menolak alamat privat IPv4", () => {
    expect(isSafePublicIp("10.0.0.1")).toBe(false);
    expect(isSafePublicIp("172.16.5.4")).toBe(false);
    expect(isSafePublicIp("192.168.1.1")).toBe(false);
  });

  it("menolak loopback dan link-local", () => {
    expect(isSafePublicIp("127.0.0.1")).toBe(false);
    expect(isSafePublicIp("169.254.169.254")).toBe(false);
  });

  it("menolak alamat khusus lain", () => {
    expect(isSafePublicIp("0.0.0.0")).toBe(false);
    expect(isSafePublicIp("100.64.0.1")).toBe(false);
    expect(isSafePublicIp("224.0.0.1")).toBe(false);
  });

  it("menolak IPv6 loopback dan unique-local", () => {
    expect(isSafePublicIp("::1")).toBe(false);
    expect(isSafePublicIp("fd00::1")).toBe(false);
    expect(isSafePublicIp("fe80::1")).toBe(false);
  });

  it("menerima alamat publik", () => {
    expect(isSafePublicIp("8.8.8.8")).toBe(true);
    expect(isSafePublicIp("1.1.1.1")).toBe(true);
    expect(isSafePublicIp("2606:4700:4700::1111")).toBe(true);
  });

  it("menolak string yang bukan IP", () => {
    expect(isSafePublicIp("contoh.com")).toBe(false);
  });
});

describe("pemrosesan HTML lowongan", () => {
  it("membuang script dan style", () => {
    const html =
      "<html><head><style>x{}</style></head>" +
      "<body><script>alert(1)</script><h1>Job</h1></body></html>";
    const text = htmlToPlainText(html);
    expect(text).not.toContain("alert");
    expect(text).not.toContain("x{}");
    expect(text).toContain("Job");
  });

  it("mengubah entity dasar", () => {
    expect(decodeEntities("A &amp; B &lt;C&gt;")).toBe("A & B <C>");
  });

  it("merapatkan spasi hasil tag", () => {
    expect(htmlToPlainText("<p>Frontend</p><p>Intern</p>")).toBe(
      "Frontend Intern",
    );
  });
});
