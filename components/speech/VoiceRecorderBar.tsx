"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@heroui/react";
import { Microphone, Pause } from "iconoir-react";
import { TimerDisplay, TimerIcon, TimerRoot } from "@/components/ui/timer";
import { useTranscribeAudio } from "@/hooks/use-speech";
import type { TargetLang } from "@/types/profile";

interface VoiceRecorderBarProps {
  sessionId: string;
  turnNo: number;
  targetLang: TargetLang;
  onTranscriptReady: (text: string) => void;
  onRecordingStateChange?: (recording: boolean) => void;
  onError?: (message: string) => void;
}

const MAX_RECORD_SECONDS = 120;

export function VoiceRecorderBar({
  sessionId,
  turnNo,
  targetLang,
  onTranscriptReady,
  onRecordingStateChange,
  onError,
}: VoiceRecorderBarProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const transcribe = useTranscribeAudio();

  const stopTracks = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    return () => {
      stopTracks();
    };
  }, []);

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    onRecordingStateChange?.(false);
    stopTracks();
  };

  const startRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      onError?.("Browser tidak mendukung rekaman suara. Silakan ketik jawaban Anda.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        if (blob.size === 0) return;
        try {
          const res = await transcribe.mutateAsync({
            audio: blob,
            targetLang,
            sessionId,
            turnNo,
            assessPronunciation: true,
          });
          onTranscriptReady(res.transcript);
        } catch {
          onError?.("Layanan suara sedang tidak tersedia. Mode teks siap digunakan.");
        }
      };

      recorder.start();
      setSeconds(0);
      setIsRecording(true);
      onRecordingStateChange?.(true);

      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev + 1 >= MAX_RECORD_SECONDS) {
            stopRecording();
            return MAX_RECORD_SECONDS;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      onError?.("Izin mikrofon ditolak atau tidak tersedia. Silakan ketik jawaban Anda.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!isRecording ? (
        <Button
          type="button"
          variant="outline"
          isDisabled={transcribe.isPending}
          onPress={startRecording}
          className="min-h-[40px] rounded-full border-[var(--color-border)] px-3.5 text-xs font-medium"
        >
          <Microphone className="h-4 w-4" />
          {transcribe.isPending ? "Mengubah suara ke teks..." : "Rekam Suara"}
        </Button>
      ) : (
        <>
          <Button
            type="button"
            variant="danger"
            onPress={stopRecording}
            className="min-h-[40px] rounded-full px-3.5 text-xs font-medium"
          >
            <Pause className="h-4 w-4" />
            Selesai Bicara
          </Button>
          <TimerRoot>
            <TimerIcon loading />
            <TimerDisplay seconds={seconds} maxSeconds={MAX_RECORD_SECONDS} />
          </TimerRoot>
        </>
      )}
    </div>
  );
}
