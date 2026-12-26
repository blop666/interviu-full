"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@heroui/react";
import {
  Compass,
  Home,
  InfoCircle,
  LogOut,
  Menu,
  Microphone,
  NavArrowRight,
  Plus,
  Reports,
  Settings,
  Xmark,
} from "iconoir-react";
import {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarNav,
  SidebarSection,
  SidebarToggle,
  useSidebar,
} from "@/components/ui/sidebar";
import { Wordmark } from "./Wordmark";
import { useLogout, useMe } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const WORKSPACE_ITEMS = [
  { href: "/home", label: "Beranda", icon: Home },
  { href: "/practice", label: "Mulai Latihan", icon: Microphone },
  { href: "/career", label: "Arah Karier", icon: Compass },
  { href: "/history", label: "Riwayat Sesi", icon: Reports },
];

const SETTINGS_ITEMS = [
  { href: "/settings", label: "Pengaturan", icon: Settings },
];

const ALL_NAV_ITEMS = [...WORKSPACE_ITEMS, ...SETTINGS_ITEMS];

function InterviuMark() {
  const { collapsed } = useSidebar();
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Image
        src="/interviu-mark.png"
        alt="Logo InterviU"
        width={36}
        height={36}
        className="size-9 shrink-0"
      />
      {!collapsed && (
        <span className="truncate font-serif-display text-base font-normal tracking-tight text-white">
          InterviU
        </span>
      )}
    </div>
  );
}

/** Motivational info panel shown above the user footer */
function SidebarMotivationPanel() {
  const { collapsed } = useSidebar();
  if (collapsed) return null;
  return (
    <div className="mx-2.5 mb-2 rounded-xl bg-[var(--color-primary)]/90 p-3">
      <div className="flex items-start gap-2">
        <InfoCircle className="mt-0.5 size-4 shrink-0 text-white/70" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-[12px] font-semibold leading-snug text-white">
            Terus belajar, raih masa depanmu!
          </p>
          <p className="mt-0.5 text-[11px] leading-snug text-white/65">
            Latihan rutin meningkatkan kepercayaan diri dalam wawancara.
          </p>
        </div>
        <Link
          href="/practice"
          aria-label="Mulai latihan"
          className="ml-auto flex size-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-white transition-colors hover:bg-white/30"
        >
          <NavArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}

function SidebarUserFooter({
  name,
  email,
  onLogout,
  isPending,
}: {
  name: string;
  email: string;
  onLogout: () => void;
  isPending: boolean;
}) {
  const { collapsed } = useSidebar();
  const initial = (name.trim().charAt(0) || "P").toUpperCase();

  return (
    <>
      <div
        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-semibold text-white"
        aria-hidden="true"
      >
        {initial}
      </div>
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12.5px] font-medium leading-tight text-white">
            {name}
          </div>
          {email && (
            <div className="truncate text-[11px] leading-tight text-white/60">
              {email}
            </div>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={onLogout}
        disabled={isPending}
        title="Keluar"
        aria-label="Keluar"
        className="flex size-7 shrink-0 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-40"
      >
        <LogOut className="size-4" />
      </button>
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: meData } = useMe();
  const logout = useLogout();

  const user = meData?.user;

  const isActive = (href: string) => {
    if (href === "/practice") {
      return (
        pathname === "/practice" ||
        pathname.startsWith("/room") ||
        pathname.startsWith("/briefing") ||
        pathname.startsWith("/setup")
      );
    }
    return pathname === href || (href !== "/home" && pathname.startsWith(href));
  };

  const handleLogout = async () => {
    await logout.mutateAsync();
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-[var(--color-page)]">
      {/* Desktop Collapsible Indigo Sidebar */}
      <aside className="sticky top-0 hidden h-screen shrink-0 lg:block">
        <Sidebar
          variant="collapsible"
          width={244}
          collapsedWidth={68}
          aria-label="Navigasi utama"
          className="sidebar-glass"
        >
          <SidebarHeader>
            <InterviuMark />
            <SidebarToggle className="ml-auto" />
          </SidebarHeader>

          <SidebarNav>
            <SidebarSection label="Latihan">
              {WORKSPACE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarItem
                    key={item.href}
                    href={item.href}
                    icon={<Icon className="size-[18px]" />}
                    active={isActive(item.href)}
                  >
                    {item.label}
                  </SidebarItem>
                );
              })}
            </SidebarSection>

            <SidebarSection label="Akun">
              {SETTINGS_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarItem
                    key={item.href}
                    href={item.href}
                    icon={<Icon className="size-[18px]" />}
                    active={isActive(item.href)}
                  >
                    {item.label}
                  </SidebarItem>
                );
              })}
            </SidebarSection>
          </SidebarNav>

          <SidebarMotivationPanel />
          <SidebarFooter>
            <SidebarUserFooter
              name={user?.name ?? "Peserta"}
              email={user?.email ?? ""}
              onLogout={handleLogout}
              isPending={logout.isPending}
            />
          </SidebarFooter>
        </Sidebar>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="sidebar-glass relative z-50 flex w-64 max-w-[85vw] flex-col justify-between p-4 text-white shadow-xl">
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
                {ALL_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-medium",
                        active
                          ? "bg-[var(--color-primary)] text-white"
                          : "text-white/75 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <Link
                  href="/practice"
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
          <Link href="/home" aria-label="InterviU" className="inline-flex items-center">
            <Image
              src="/logo.png"
              alt="InterviU"
              width={120}
              height={48}
              className="h-9 w-auto object-contain"
              priority
            />
          </Link>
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

        <main className="w-full flex-1 px-4 py-3 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
