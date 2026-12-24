"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type MascotAppState =
  | "idle"
  | "listening"
  | "thinking"
  | "speaking"
  | "probing"
  | "happy"
  | "error"
  | "offline";

const HOLD_MS = 400;

export function useMascotState(initialState: MascotAppState = "idle") {
  const [state, setState] = useState<MascotAppState>(initialState);
  const lastChangeRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const transition = useCallback((next: MascotAppState) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    // Errors always override immediately
    if (next === "error" || next === "offline") {
      lastChangeRef.current = Date.now();
      setState(next);
      return;
    }

    const elapsed = Date.now() - lastChangeRef.current;
    if (elapsed >= HOLD_MS) {
      lastChangeRef.current = Date.now();
      setState(next);
    } else {
      timerRef.current = setTimeout(() => {
        lastChangeRef.current = Date.now();
        setState(next);
      }, HOLD_MS - elapsed);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { mascotState: state, setMascotState: transition };
}
