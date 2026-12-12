import Link from "next/link";
import { cn } from "@/lib/utils";

interface WordmarkProps {
  href?: string;
  tone?: "dark" | "light";
  className?: string;
}

export function Wordmark({
  href = "/",
  tone = "dark",
  className,
}: WordmarkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-baseline gap-0.5 font-serif-display text-2xl font-semibold tracking-tight transition-opacity hover:opacity-85",
        tone === "dark" ? "text-[var(--color-on-surface)]" : "text-white",
        className
      )}
    >
      <span>Intervi</span>
      <span
        className={
          tone === "dark"
            ? "text-[var(--color-primary)]"
            : "text-[var(--color-tertiary)]"
        }
      >
        U
      </span>
    </Link>
  );
}
