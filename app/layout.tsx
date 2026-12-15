import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InterviU — Latihan Wawancara Kerja",
  description:
    "Latihan wawancara kerja berbahasa Inggris, Jerman, dan Jepang untuk siswa SMK dan lulusan baru.",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className="bg-canvas text-foreground font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
