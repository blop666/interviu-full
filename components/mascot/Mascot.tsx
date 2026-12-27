"use client";

import { useEffect, useState } from "react";
import { RobotHead, type RobotHeadState } from "robot-heads";
import type { MascotAppState } from "@/hooks/use-mascot-state";
import { STATE_LABEL } from "@/components/mascot/labels";
import { cn } from "@/lib/utils";

export interface MascotProps {
  state: MascotAppState;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  /** Sembunyikan label status (dipakai saat maskot berdiri sendiri dalam tile). */
  showLabel?: boolean;
}

const SIZE_PX: Record<NonNullable<MascotProps["size"]>, number> = {
  sm: 72,
  md: 96,
  lg: 128,
  // Render native pada ukuran besar. Jangan memakai scale CSS dari canvas
  // 128px karena hasilnya terlihat blur pada loading Report.
  xl: 300,
};

function mapToRobotState(state: MascotAppState): RobotHeadState {
  if (state === "probing") return "thinking";
  if (state === "offline") return "sleeping";
  return state;
}

/**
 * Isolated wrapper for robot-heads (MIT).
 * Do not import robot-heads anywhere else in the codebase.
 */
export function Mascot({ state, size = "md", className, showLabel = true }: MascotProps) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const px = SIZE_PX[size];
  const label = STATE_LABEL[state];

  return (
    <div className={cn("inline-flex flex-col items-center gap-1.5", className)}>
      <RobotHead
        state={mapToRobotState(state)}
        size={px}
        color="#f2f1fa"
        trimColor="#3930b8"
        screenColor="#26225e"
        paused={reducedMotion}
        aria-label={`Maskot InterviU: ${label}`}
      />
      {showLabel && (
        <span
          aria-live="polite"
          className="rounded-full bg-[var(--color-surface-mist)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-secondary)]"
        >
          {label}
        </span>
      )}
    </div>
  );
}
