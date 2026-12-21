import Link from "next/link";
import Image from "next/image";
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
        "inline-flex items-center gap-2 transition-opacity hover:opacity-85",
        className
      )}
    >
      <Image
        src={tone === "dark" ? "/interviu-logo.png" : "/interviu-mark.png"}
        alt="Logo InterviU"
        width={40}
        height={40}
        className="size-10 shrink-0"
      />
      <span
        className={cn(
          "font-serif-display text-2xl font-semibold tracking-tight",
          tone === "dark" ? "text-[var(--color-on-surface)]" : "text-white",
        )}
      >
        Intervi<span className={tone === "dark" ? "text-[var(--color-primary)]" : "text-[var(--color-tertiary)]"}>U</span>
      </span>
    </Link>
  );
}
