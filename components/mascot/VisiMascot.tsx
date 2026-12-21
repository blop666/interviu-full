"use client";

import { useEffect, useState } from "react";
import {
  Visi,
  createVisi,
  type Colours,
  type FeelingName,
  type Vec,
} from "visi-react";
import type { MascotAppState } from "@/hooks/use-mascot-state";
import { STATE_LABEL } from "@/components/mascot/labels";
import { cn } from "@/lib/utils";

export interface VisiMascotProps {
  state: MascotAppState;
  size?: "sm" | "md" | "lg" | "xl" | "full";
  className?: string;
  /** Sembunyikan label status (dipakai saat maskot berdiri sendiri dalam tile). */
  showLabel?: boolean;
  /**
   * Apa yang dipandangi Visi: arah tetap (`Vec`) atau elemen yang dipandangi
   * (ref). `null` = Visi menghadap depan.
   */
  target?: Vec | { readonly current: Element | null } | null;
}

/**
 * Ukuran kotak canvas (bukan piksel absolut): kotak menentukan skala gambar,
 * jadi kotak yang lebih besar = maskot lebih besar.
 * `xl` mengikuti tinggi viewport supaya maskot memenuhi panggung meeting.
 * `full` untuk panggung panggilan layar penuh di Ruang Wawancara.
 */
const SIZE_BOX: Record<NonNullable<VisiMascotProps["size"]>, string> = {
  sm: "size-[72px]",
  md: "size-24",
  lg: "size-32",
  xl: "size-[150px] sm:size-[clamp(190px,min(34vh,70vw),340px)]",
  full: "size-[clamp(200px,min(56vh,84vw),560px)]",
};

/**
 * Palet InterviU (`DESIGN.md` §1) per feeling, dari crown kepala ke dasar badan.
 * Kepala gelap (indigo) → badan terang (periwinkle), mengikuti konvensi
 * pustaka dan kontras terhadap lingkaran lavender di Ruang Wawancara.
 * Hanya feeling yang dipakai maskot ini yang ditulis; feeling lain memakai
 * warna bawaan pustaka dan tidak pernah tampil.
 */
const THEME: Colours = {
  feelings: {
    calm: ["#26225e", "#3930b8", "#4f46e5", "#c9d0ff"],
    curious: ["#26225e", "#3930b8", "#4f46e5", "#efedff"],
    warm: ["#26225e", "#3930b8", "#4f46e5", "#c9d0ff"],
    delighted: ["#26225e", "#3930b8", "#2563eb", "#c9d0ff"],
    startled: ["#26225e", "#3930b8", "#5b5f87", "#c9d0ff"],
  },
};

type Pose = {
  activity: "idle" | "listening" | "thinking" | "speaking";
  feeling: FeelingName;
};

/**
 * Pemetaan state aplikasi → aktivitas + ekspresi Visi.
 * Mengikuti aturan lama: `probing → thinking`, `offline → idle`, dan `error`
 * tidak pernah memakai ekspresi negatif (marah/kecewa/menghina).
 */
const POSE: Record<MascotAppState, Pose> = {
  idle: { activity: "idle", feeling: "calm" },
  listening: { activity: "listening", feeling: "curious" },
  thinking: { activity: "thinking", feeling: "calm" },
  speaking: { activity: "speaking", feeling: "warm" },
  probing: { activity: "thinking", feeling: "curious" },
  happy: { activity: "idle", feeling: "delighted" },
  error: { activity: "idle", feeling: "startled" },
  offline: { activity: "idle", feeling: "calm" },
};

/**
 * Isolated wrapper for visi-react (MIT).
 * Do not import visi-react anywhere else in the codebase.
 *
 * ponytail: level suara TTS belum diumpankan (`visi.voice`) karena BE TTS
 * masih stub dan tidak ada elemen audio yang bisa dianalisis — sambungkan
 * saat pipeline TTS nyata berjalan.
 */
export function VisiMascot({
  state,
  size = "md",
  className,
  showLabel = true,
  target = null,
}: VisiMascotProps) {
  const [visi] = useState(() =>
    // `followPointer: false` — kalau ikut pointer, Visi akan mengejar kursor
    // di seluruh halaman. Look-nya digerakkan `target` (hanya saat kursor di
    // atas kartu interviewer).
    createVisi({
      figure: "visitor",
      restingMood: "calm",
      colours: THEME,
      followPointer: false,
    }),
  );

  useEffect(() => {
    const pose = POSE[state];
    if (pose.activity === "listening") visi.listen();
    else if (pose.activity === "thinking") visi.think();
    else if (pose.activity === "speaking") visi.speak();
    else visi.idle();
    visi.feel(pose.feeling);
  }, [visi, state]);

  const label = STATE_LABEL[state];

  return (
    <div className={cn("inline-flex flex-col items-center gap-1.5", className)}>
      <div className={SIZE_BOX[size]}>
        <Visi
          visi={visi}
          target={target}
          framing={size === "sm" ? "face" : "bust"}
          label={`Maskot InterviU: ${label}`}
        />
      </div>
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
