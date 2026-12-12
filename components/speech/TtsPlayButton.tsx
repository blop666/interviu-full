"use client";

import { useState } from "react";
import { Button } from "@heroui/react";
import { SoundHigh } from "iconoir-react";
import { usePlayTts } from "@/hooks/use-speech";
import type { TargetLang } from "@/types/profile";

interface TtsPlayButtonProps {
  text: string;
  targetLang: TargetLang;
  purpose: "question" | "pronunciation_example";
  label?: string;
  onSpeakingChange?: (speaking: boolean) => void;
}

export function TtsPlayButton({
  text,
  targetLang,
  purpose,
  label = "Putar Suara",
  onSpeakingChange,
}: TtsPlayButtonProps) {
  const playTts = usePlayTts();
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = async () => {
    try {
      const blob = await playTts.mutateAsync({ text, targetLang, purpose });
      if (!blob) {
        // Stub mode: fallback to browser SpeechSynthesis if available
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = targetLang;
          utter.onstart = () => {
            setIsPlaying(true);
            onSpeakingChange?.(true);
          };
          utter.onend = () => {
            setIsPlaying(false);
            onSpeakingChange?.(false);
          };
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(utter);
        }
        return;
      }

      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onplay = () => {
        setIsPlaying(true);
        onSpeakingChange?.(true);
      };
      audio.onended = () => {
        setIsPlaying(false);
        onSpeakingChange?.(false);
        URL.revokeObjectURL(url);
      };
      await audio.play();
    } catch {
      setIsPlaying(false);
      onSpeakingChange?.(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      isDisabled={playTts.isPending || isPlaying}
      onPress={handlePlay}
      className="min-h-[36px] rounded-full border-[var(--color-border)] px-3 text-xs font-medium"
    >
      <SoundHigh className="h-3.5 w-3.5" />
      <span>{isPlaying ? "Membacakan..." : label}</span>
    </Button>
  );
}
