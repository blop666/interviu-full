import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Folder hasil build. Bisa diarahkan lewat NEXT_DIST_DIR agar `next build`
  // tidak menimpa artefak `next dev` yang sedang berjalan (dipakai gate).
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  // Package pure-JS yang lebih aman tidak di-bundle oleh Turbopack.
  serverExternalPackages: ["postgres", "mammoth", "unpdf"],
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
