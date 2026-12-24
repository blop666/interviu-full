"use client";

import { Orb, VARIANTS, type OrbLook } from "@/components/ui/thinking-orbs";

const looks = Object.entries(VARIANTS).flatMap(([state, variants]) =>
  variants.map((variant) => ({ state, variant }) as OrbLook),
);

/** Galeri seluruh look orb — untuk cek visual cepat tiap status agent. */
export function ThinkingOrbsDemo() {
  return (
    <div className="grid grid-cols-3 gap-x-10 gap-y-8 text-[var(--color-on-surface)] sm:grid-cols-5">
      {looks.map((look) => (
        <div
          key={`${look.state}-${look.variant}`}
          className="flex flex-col items-center gap-3"
        >
          <Orb {...look} size={48} />
          <span className="text-xs text-[var(--color-secondary)]">
            {look.state}
            {look.variant !== "default" && ` · ${look.variant}`}
          </span>
        </div>
      ))}
    </div>
  );
}
