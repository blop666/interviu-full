/**
 * Placeholder backend.
 *
 * Halaman ini HANYA placeholder sampai tim FE mengimplementasikan
 * layar H0 (landing) sesuai DESIGN.md. Jangan menambah fitur UI di sini —
 * seluruh komponen harus berasal dari `ui-libbrary/` (HeroUI v3).
 */
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-4 px-6 py-16">
      <p className="text-caption text-foreground-subtle uppercase tracking-widest">
        InterviU
      </p>
      <h1 className="font-serif text-h1 text-foreground">
        Backend aktif, antarmuka menyusul.
      </h1>
      <p className="text-body text-foreground-muted">
        Placeholder ini akan diganti tim FE dengan landing page sesuai
        DESIGN.md. Untuk memverifikasi layanan, panggil endpoint kesehatan.
      </p>
      <p className="text-body-sm text-foreground-subtle">
        <code className="text-foreground">GET /api/health</code>
      </p>
    </main>
  );
}
