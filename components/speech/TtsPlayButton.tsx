"use client";

import { Button } from "@heroui/react";
import { SoundHigh } from "iconoir-react";
import { useTtsSpeaker } from "@/hooks/use-speech";
import type { TargetLang } from "@/types/profile";

interface TtsPlayButtonProps {
  text: string;
  targetLang: TargetLang;
  purpose: "question" | "pronunciation_example";
  label?: string;
  isDisabled?: boolean;
  isReady?: boolean;
  onSpeakingChange?: (speaking: boolean) => void;
}

export function TtsPlayButton({
  text,
  targetLang,
  purpose,
  label = "Putar Suara",
  isDisabled = false,
  isReady = true,
  onSpeakingChange,
}: TtsPlayButtonProps) {
  const { speak, isPlaying } = useTtsSpeaker();

  const handlePlay = async () => {
    onSpeakingChange?.(true);
    try {
      await speak(text, targetLang, purpose);
    } finally {
      onSpeakingChange?.(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      isDisabled={isDisabled || !isReady || isPlaying}
      onPress={handlePlay}
      className="min-h-[36px] rounded-full border-[var(--color-border)] px-3 text-xs font-medium"
    >
      <SoundHigh className="h-3.5 w-3.5" />
      <span>{isPlaying ? "Membacakan..." : label}</span>
    </Button>
  );
}
