"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SegmentedControlOption<T extends string = string> {
  value: T;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
  /** Class tambahan pada label (mis. `font-jp` untuk teks Jepang). */
  labelClassName?: string;
}

export interface SegmentedControlTabsProps<T extends string = string> {
  options: Array<SegmentedControlOption<T>>;
  value: T;
  onValueChange: (value: T) => void;
  "aria-label"?: string;
  className?: string;
}

export function SegmentedControlTabs<T extends string = string>({
  options,
  value,
  onValueChange,
  "aria-label": ariaLabel = "Pilihan segmen",
  className,
}: SegmentedControlTabsProps<T>) {
  const listRef = React.useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = options.findIndex((o) => o.value === value);
    if (idx === -1) return;
    let nextIdx: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIdx = (idx + 1) % options.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIdx = (idx - 1 + options.length) % options.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = options.length - 1;
    }
    if (nextIdx === null) return;
    event.preventDefault();
    const next = options[nextIdx];
    if (!next) return;
    onValueChange(next.value);
    listRef.current
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [nextIdx]?.focus();
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={cn(
        "flex items-stretch gap-1 rounded-2xl bg-[var(--color-surface-mist)]/70 p-1",
        className,
      )}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "flex min-w-0 flex-1 basis-0 flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-2 text-center text-xs font-medium transition-colors duration-150",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]",
              selected
                ? "bg-[var(--color-primary)] text-white shadow-xs"
                : "text-[var(--color-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-on-surface)]",
            )}
          >
            {option.icon && (
              <span className="flex shrink-0 items-center">{option.icon}</span>
            )}
            <span className="w-full min-w-0 leading-tight">
              <span
                className={cn("block truncate font-semibold", option.labelClassName)}
              >
                {option.label}
              </span>
              {option.sublabel && (
                <span
                  className={cn(
                    "block truncate text-[10.5px]",
                    selected ? "text-white/80" : "text-[var(--color-secondary)]",
                  )}
                >
                  {option.sublabel}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedControlTabs;
