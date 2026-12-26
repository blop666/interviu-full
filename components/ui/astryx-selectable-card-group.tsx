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
  "aria-label"?: string;
  value: string | null;
  onChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export function SelectableCardGroup({
  label,
  description,
  "aria-label": ariaLabel,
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
        aria-label={!label ? ariaLabel : undefined}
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
        "flex items-start gap-2.5 rounded-2xl p-3 text-left transition-colors duration-150",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]",
        selected
          ? "bg-[var(--color-primary)] text-white shadow-xs"
          : "bg-[var(--color-surface-mist)] hover:bg-[var(--color-surface-tint)]",
        className,
      )}
    >
      {icon && (
        <span
          className={cn(
            "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg",
            selected
              ? "bg-white/20 text-white"
              : "bg-[var(--color-surface)] text-[var(--color-secondary)]",
          )}
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span
            className={cn(
              "text-xs font-semibold",
              selected ? "text-white" : "text-[var(--color-on-surface)]",
            )}
          >
            {label}
          </span>
        </span>
        {description && (
          <span className="mt-1 flex items-center justify-between gap-2">
            <span
              className={cn(
                "min-w-0 text-[11px] leading-snug",
                selected ? "text-white/80" : "text-[var(--color-secondary)]",
              )}
            >
              {description}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "flex size-4 shrink-0 items-center justify-center rounded-full transition-colors",
                selected
                  ? "bg-white text-[var(--color-primary)]"
                  : "border border-[var(--color-border)]",
              )}
            >
              {selected && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
            </span>
          </span>
        )}
        {children}
      </span>
    </button>
  );
}

export default SelectableCardGroup;
