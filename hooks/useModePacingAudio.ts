// hooks/useModePacingAudio.ts — Lifecycle hook starting Web Audio pacing cues on mode run and cancelling cleanly on skip/stop/unmount
"use client";

import { useCallback, useEffect, useRef } from "react";
import type { ModeId } from "@/types";
import { useCelebration } from "./useCelebration";
import { useDramaLevel } from "./useDramaLevel";

export interface UseModePacingAudioOptions {
  skipTickCues?: boolean;
  includeRevealWin?: boolean;
}

export interface UseModePacingAudioResult {
  stopCuesNow: () => void;
  wasInterrupted: () => boolean;
  markSkipped: () => void;
}

export function useModePacingAudio(
  modeId: ModeId,
  isRunning: boolean,
  options?: UseModePacingAudioOptions
): UseModePacingAudioResult {
  const { startPacingCues, stopPacingCues } = useCelebration();
  const { dramaLevel } = useDramaLevel();
  const wasRunningRef = useRef(false);
  const skippedRef = useRef(false);

  const skipTickCues = options?.skipTickCues ?? true;
  const includeRevealWin = options?.includeRevealWin ?? false;

  useEffect(() => {
    if (isRunning && !wasRunningRef.current) {
      wasRunningRef.current = true;
      skippedRef.current = false;
      startPacingCues(modeId, dramaLevel, {
        skipTickCues,
        includeRevealWin,
      });
    } else if (!isRunning && wasRunningRef.current) {
      wasRunningRef.current = false;
      stopPacingCues();
    }
  }, [
    dramaLevel,
    includeRevealWin,
    isRunning,
    modeId,
    skipTickCues,
    startPacingCues,
    stopPacingCues,
  ]);

  useEffect(() => {
    return () => {
      wasRunningRef.current = false;
      stopPacingCues();
    };
  }, [stopPacingCues]);

  const stopCuesNow = useCallback(() => {
    wasRunningRef.current = false;
    stopPacingCues();
  }, [stopPacingCues]);

  const markSkipped = useCallback(() => {
    skippedRef.current = true;
    wasRunningRef.current = false;
    stopPacingCues();
  }, [stopPacingCues]);

  const wasInterrupted = useCallback(() => skippedRef.current, []);

  return { stopCuesNow, wasInterrupted, markSkipped };
}
