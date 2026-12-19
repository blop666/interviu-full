"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SegmentedControlOption<T extends string = string> {
  value: T;
  label: string;
  sublabel?: string;
  icon?: React.ReactNode;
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
        "inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-mist)]/80 p-1",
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
              "inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-left text-xs font-medium transition-all duration-150",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]",
              selected
                ? "bg-[var(--color-primary)] text-white shadow-xs"
                : "text-[var(--color-secondary)] hover:bg-[var(--color-surface)]/80 hover:text-[var(--color-on-surface)]",
            )}
          >
            {option.icon && (
              <span className="flex shrink-0 items-center">{option.icon}</span>
            )}
            <span className="leading-tight">
              <span className="block font-semibold">{option.label}</span>
              {option.sublabel && (
                <span
                  className={cn(
                    "block text-[10.5px]",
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
