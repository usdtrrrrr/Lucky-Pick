"use client";

import { useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import {
  launchConfettiBurst,
  playTickTone,
  playWinTone,
  readMutedPreference,
  subscribeMutedPreference,
  writeMutedPreference,
  type TickToneOptions,
} from "@/lib/effects";

export interface UseCelebrationResult {
  isMuted: boolean;
  setMuted: (muted: boolean) => void;
  toggleMute: () => void;
  triggerTick: (options?: TickToneOptions) => void;
  triggerCelebration: () => void;
}

export function useCelebration(): UseCelebrationResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isMuted = useSyncExternalStore<boolean>(
    subscribeMutedPreference,
    readMutedPreference,
    () => false
  );
  const confettiCleanupsRef = useRef<Set<() => void>>(new Set());

  useEffect(() => {
    const cleanups = confettiCleanupsRef.current;
    return () => {
      for (const cleanup of cleanups) {
        cleanup();
      }
      cleanups.clear();
    };
  }, []);

  const setMuted = useCallback((muted: boolean) => {
    writeMutedPreference(muted);
  }, []);

  const toggleMute = useCallback(() => {
    writeMutedPreference(!readMutedPreference());
  }, []);

  const triggerTick = useCallback((options?: TickToneOptions) => {
    playTickTone(readMutedPreference(), options);
  }, []);

  const triggerCelebration = useCallback(() => {
    playWinTone(readMutedPreference());

    if (prefersReducedMotion) {
      return;
    }

    const cleanup = launchConfettiBurst({ reducedMotion: false });
    confettiCleanupsRef.current.add(cleanup);
  }, [prefersReducedMotion]);

  return {
    isMuted,
    setMuted,
    toggleMute,
    triggerTick,
    triggerCelebration,
  };
}
