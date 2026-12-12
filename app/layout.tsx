import type { Metadata } from "next";
import { Platypi, Plus_Jakarta_Sans, Noto_Sans_JP } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const platypi = Platypi({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jp",
  display: "swap",
});

export const metadata: Metadata = {
  title: "InterviU — Lawan Latihan Wawancara Kerja Bahasa Asing",
  description:
    "Latihan wawancara kerja dalam Bahasa Inggris, Jerman, dan Jepang dengan umpan balik dua jalur (Isi & Bahasa) berbahasa Indonesia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${platypi.variable} ${plusJakarta.variable} ${notoSansJp.variable}`}
    >
      <body className="min-h-screen bg-[var(--color-background)] text-[var(--color-on-surface)] antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
