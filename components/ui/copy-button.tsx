"use client";

import { useState } from "react";
import { Button } from "@heroui/react";
import { Check, Copy } from "iconoir-react";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}

/**
 * Adapted from ui-libbrary/cult-ui/copy-button.tsx:
 * uses HeroUI Button + iconoir-react (Check, Copy) + clipboard fallback.
 */
export function CopyButton({
  value,
  label = "Salin",
  copiedLabel = "Tersalin",
  className,
}: CopyButtonProps) {
  const [hasCopied, setHasCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 1800);
    } catch {
      // Ignore clipboard permission denial
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onPress={handleCopy}
      aria-label={hasCopied ? copiedLabel : label}
      className={cn(
        "min-h-[32px] gap-1 rounded-full px-2.5 text-[11px] font-medium text-[var(--color-secondary)] hover:bg-[var(--color-surface)]",
        className
      )}
    >
      {hasCopied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-700" />
          <span className="text-emerald-700">{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </Button>
  );
}
