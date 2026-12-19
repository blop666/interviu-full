"use client";

import * as React from "react";
import { Check } from "iconoir-react";
import { cn } from "@/lib/utils";

interface GroupContextValue {
  value: string | null;
  onChange: (value: string) => void;
}

const GroupContext = React.createContext<GroupContextValue | null>(null);

export interface SelectableCardGroupProps {
  label?: string;
  description?: string;
  value: string | null;
  onChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export function SelectableCardGroup({
  label,
  description,
  value,
  onChange,
  children,
  className,
}: SelectableCardGroupProps) {
  const groupId = React.useId();

  return (
    <GroupContext.Provider value={{ value, onChange }}>
      <div
        role="radiogroup"
        aria-labelledby={label ? `${groupId}-label` : undefined}
        className={cn("space-y-1.5", className)}
      >
        {(label || description) && (
          <div>
            {label && (
              <span
                id={`${groupId}-label`}
                className="text-xs font-semibold text-[var(--color-on-surface)]"
              >
                {label}
              </span>
            )}
            {description && (
              <p className="text-[11px] text-[var(--color-secondary)]">
                {description}
              </p>
            )}
          </div>
        )}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{children}</div>
      </div>
    </GroupContext.Provider>
  );
}

export interface SelectableCardProps {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function SelectableCard({
  value,
  label,
  description,
  icon,
  children,
  className,
}: SelectableCardProps) {
  const ctx = React.useContext(GroupContext);
  if (!ctx) {
    throw new Error(
      "SelectableCard must be used within a <SelectableCardGroup />",
    );
  }

  const selected = ctx.value === value;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => ctx.onChange(value)}
      className={cn(
        "relative flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition-all duration-150",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]",
        selected
          ? "border-[var(--color-primary)] bg-[var(--color-surface-tint)]/55 shadow-xs"
          : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-secondary)]/50 hover:bg-[var(--color-surface-mist)]/45",
        className,
      )}
    >
      {icon && (
        <span
          className={cn(
            "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg",
            selected
              ? "bg-[var(--color-primary)] text-white"
              : "bg-[var(--color-surface-mist)] text-[var(--color-secondary)]",
          )}
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 pr-5">
        <span className="block text-xs font-semibold text-[var(--color-on-surface)]">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-[11px] leading-snug text-[var(--color-secondary)]">
            {description}
          </span>
        )}
        {children}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-2.5 right-2.5 flex size-4 items-center justify-center rounded-full transition-opacity",
          selected
            ? "text-[var(--color-primary)] opacity-100"
            : "text-[var(--color-border)] opacity-60",
        )}
      >
        {selected ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <span className="size-3.5 rounded-full border border-[var(--color-border)]" />
        )}
      </span>
    </button>
  );
}

export default SelectableCardGroup;
