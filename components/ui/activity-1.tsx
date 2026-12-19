"use client";

import * as React from "react";
import Link from "next/link";
import { Search, SortDown } from "iconoir-react";
import { cn } from "@/lib/utils";

export interface ActivitySessionItem {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  scoreLabel: string;
  href: string;
  active?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

export interface ActivityBlockProps {
  title?: string;
  countBadge?: number | string;
  seeAllHref?: string;
  seeAllLabel?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  items: ActivitySessionItem[];
  emptyMessage?: string;
  className?: string;
}

/** Derive a compact language tag from "Sesi en-US" → "en-US" */
function parseLangTag(title: string): string {
  const match = title.match(/([a-z]{2}-[A-Z]{2})/);
  return match ? match[1] : "";
}

export function ActivityBlock({
  title = "Sesi",
  countBadge,
  seeAllHref = "/history",
  seeAllLabel = "Semua Sesi",
  searchValue,
  onSearchChange,
  searchPlaceholder = "Cari sesi...",
  items,
  emptyMessage = "Tidak ada sesi ditemukan.",
  className,
}: ActivityBlockProps) {
  return (
    <div
      className={cn(
        "surface-shell flex flex-col p-2.5 sm:p-3",
        className,
      )}
    >
      <div className="surface-inner-card flex flex-1 flex-col p-3.5 sm:p-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="card-title-sans">{title}</h2>
            {countBadge !== undefined && (
              <span className="rounded-full bg-[var(--color-primary)] px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                {countBadge}
              </span>
            )}
          </div>
          <Link
            href={seeAllHref}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-secondary)] transition-colors hover:bg-[var(--color-surface-tint)] hover:text-[var(--color-on-surface)]"
          >
            {seeAllLabel}
            <SortDown className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        {/* Search */}
        <label className="mt-3 flex items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/60 px-3 py-2 text-xs transition-colors focus-within:border-[var(--color-primary)] focus-within:bg-[var(--color-surface)]">
          <Search className="h-3.5 w-3.5 shrink-0 text-[var(--color-secondary)]" aria-hidden="true" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full bg-transparent text-xs text-[var(--color-on-surface)] placeholder:text-[var(--color-secondary)]/60 focus:outline-none"
          />
        </label>

        {/* List */}
        {items.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-3 text-center">
            <p className="text-xs text-[var(--color-secondary)]">{emptyMessage}</p>
            <Link
              href="/practice"
              className="inline-flex min-h-[36px] items-center justify-center rounded-full bg-[var(--color-primary)] px-4 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              Mulai sesi baru
            </Link>
          </div>
        ) : (
          <ul className="mt-3 space-y-1.5">
            {items.map((item) => {
              const langTag = parseLangTag(item.title);
              return (
                <li key={item.id} className="relative">
                  {/* Indigo left-border indicator for active item */}
                  {item.active && (
                    <span
                      className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                  )}
                  <Link
                    href={item.href}
                    onClick={item.onClick}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 pl-4 transition-colors",
                      item.active
                        ? "bg-[var(--color-surface-tint)]"
                        : "hover:bg-[var(--color-surface-mist)]/60",
                    )}
                  >
                    {/* Circle number */}
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums",
                          item.active
                            ? "bg-[var(--color-primary)] text-white"
                            : "bg-[var(--color-surface-mist)] text-[var(--color-on-surface)]",
                        )}
                      >
                        {item.indexLabel}
                      </span>

                      {/* Text */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-xs font-semibold text-[var(--color-on-surface)]">
                            {item.title}
                          </p>
                          {langTag && (
                            <span className="shrink-0 rounded-md bg-[var(--color-surface-mist)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-secondary)]">
                              {langTag}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-[var(--color-secondary)]">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Score pill */}
                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums",
                        item.active
                          ? "bg-[var(--color-primary)] text-white"
                          : "bg-[var(--color-surface-mist)] text-[var(--color-on-surface)]",
                      )}
                    >
                      ⭐ {item.scoreLabel}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ActivityBlock;
