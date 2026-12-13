"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import {
  ClipboardCheck,
  Home,
  LogOut,
  Menu,
  Play,
  Plus,
  Settings,
  User,
  Xmark,
} from "iconoir-react";
import { Wordmark } from "./Wordmark";
import { useLogout } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const RAIL_ITEMS = [
  { href: "/home", label: "Beranda", icon: Home },
  { href: "/setup", label: "Mulai Latihan", icon: Play },
  { href: "/career", label: "Arah Karier", icon: User },
  { href: "/history", label: "Riwayat & Laporan", icon: ClipboardCheck },
  { href: "/settings", label: "Pengaturan", icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const logout = useLogout();

  const handleLogout = async () => {
    await logout.mutateAsync();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-[var(--color-surface-mist)]/60">
      {/* Desktop Dark Indigo Icon-Rail */}
      <aside className="hidden w-[72px] shrink-0 flex-col items-center justify-between bg-[var(--color-on-surface)] py-5 text-white lg:flex">
        <div className="flex flex-col items-center gap-6">
          <Link
            href="/home"
            title="InterviU"
            aria-label="InterviU Beranda"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 font-serif-display text-lg font-semibold text-white transition-colors hover:bg-white/20"
          >
            iU
          </Link>

          <nav aria-label="Navigasi utama" className="flex flex-col items-center gap-2">
            {RAIL_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/home" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  aria-label={item.label}
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-xl transition-colors",
                    active
                      ? "bg-[var(--color-primary)] text-white shadow-sm"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </Link>
              );
            })}
          </nav>
        </div>

        <Button
          type="button"
          variant="ghost"
          isIconOnly
          onPress={handleLogout}
          isDisabled={logout.isPending}
          aria-label="Keluar"
          className="h-11 w-11 rounded-xl text-white/70 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-5 w-5" />
        </Button>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex w-64 max-w-[85vw] flex-col justify-between bg-[var(--color-on-surface)] p-4 text-white shadow-xl">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <Wordmark href="/home" tone="light" />
                <Button
                  type="button"
                  variant="ghost"
                  isIconOnly
                  onPress={() => setMobileOpen(false)}
                  aria-label="Tutup menu"
                  className="h-10 w-10 rounded-full text-white/80 hover:bg-white/10"
                >
                  <Xmark className="h-5 w-5" />
                </Button>
              </div>
              <nav className="space-y-1">
                {RAIL_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    (item.href !== "/home" && pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-medium",
                        active
                          ? "bg-[var(--color-primary)] text-white"
                          : "text-white/75 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <Link
                  href="/setup"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex min-h-[44px] items-center gap-3 rounded-xl bg-white/10 px-3 text-sm font-medium text-white"
                >
                  <Plus className="h-5 w-5 shrink-0" />
                  <span>Sesi Baru</span>
                </Link>
              </nav>
            </div>

            <Button
              type="button"
              variant="ghost"
              onPress={handleLogout}
              className="min-h-[44px] gap-3 rounded-xl px-3 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-5 w-5" />
              <span>Keluar</span>
            </Button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 lg:hidden">
          <Wordmark href="/home" />
          <Button
            type="button"
            variant="outline"
            isIconOnly
            onPress={() => setMobileOpen(true)}
            aria-label="Buka menu navigasi"
            className="h-10 w-10 rounded-full border border-[var(--color-border)] text-[var(--color-on-surface)]"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
