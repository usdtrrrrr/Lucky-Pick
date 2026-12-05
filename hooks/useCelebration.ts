// hooks/useCelebration.ts — Audio cues, mute toggle, confetti burst, and Web Audio pacing cue controller
"use client";

import { useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import {
  createLivePacingAudioController,
  launchConfettiBurst,
  onMuteActivated,
  planPacingAudioCues,
  playDuckQuackCue,
  playTickTone,
  playWaterSplashCue,
  playWinTone,
  readMutedPreference,
  stopAllPacingAudio,
  subscribeMutedPreference,
  triggerPacingAudioCue,
  writeMutedPreference,
  type PacingCueController,
  type PlanPacingCuesOptions,
  type TickToneOptions,
} from "@/lib/effects";
import {
  resolveModePacingTimeline,
  type DramaLevel,
  type PacingAudioCue,
} from "@/lib/pacing";
import type { ModeId } from "@/types";

export interface TriggerCelebrationOptions {
  playSound?: boolean;
}

export interface UseCelebrationResult {
  isMuted: boolean;
  setMuted: (muted: boolean) => void;
  toggleMute: () => void;
  triggerTick: (options?: TickToneOptions) => void;
  triggerPhaseCue: (cue: PacingAudioCue, durationMs?: number) => void;
  triggerDuckQuack: () => void;
  triggerWaterSplash: () => void;
  startPacingCues: (
    modeId: ModeId,
    dramaLevel: DramaLevel,
    options?: PlanPacingCuesOptions
  ) => void;
  stopPacingCues: () => void;
  triggerCelebration: (options?: TriggerCelebrationOptions) => void;
}

export function useCelebration(): UseCelebrationResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isMuted = useSyncExternalStore<boolean>(
    subscribeMutedPreference,
    readMutedPreference,
    () => false
  );
  const confettiCleanupsRef = useRef<Set<() => void>>(new Set());
  const controllerRef = useRef<PacingCueController | null>(null);

  const getController = useCallback(() => {
    if (!controllerRef.current) {
      controllerRef.current = createLivePacingAudioController();
    }
    return controllerRef.current;
  }, []);

  useEffect(() => {
    const cleanups = confettiCleanupsRef.current;
    const unsubscribeMute = onMuteActivated(() => {
      controllerRef.current?.cancelAll();
    });
    return () => {
      unsubscribeMute();
      controllerRef.current?.cancelAll();
      for (const cleanup of cleanups) {
        cleanup();
      }
      cleanups.clear();
    };
  }, []);

  useEffect(() => {
    if (isMuted || prefersReducedMotion) {
      controllerRef.current?.cancelAll();
      stopAllPacingAudio();
    }
  }, [isMuted, prefersReducedMotion]);

  const setMuted = useCallback((muted: boolean) => {
    if (muted) {
      controllerRef.current?.cancelAll();
      stopAllPacingAudio();
    }
    writeMutedPreference(muted);
  }, []);

  const toggleMute = useCallback(() => {
    const nextMuted = !readMutedPreference();
    if (nextMuted) {
      controllerRef.current?.cancelAll();
      stopAllPacingAudio();
    }
    writeMutedPreference(nextMuted);
  }, []);

  const triggerTick = useCallback(
    (options?: TickToneOptions) => {
      if (prefersReducedMotion) return;
      playTickTone(readMutedPreference(), options);
    },
    [prefersReducedMotion]
  );

  const triggerPhaseCue = useCallback(
    (cue: PacingAudioCue, durationMs = 1000) => {
      if (prefersReducedMotion) return;
      triggerPacingAudioCue(cue, durationMs, readMutedPreference());
    },
    [prefersReducedMotion]
  );

  const triggerDuckQuack = useCallback(() => {
    if (prefersReducedMotion) return;
    playDuckQuackCue(readMutedPreference());
  }, [prefersReducedMotion]);

  const triggerWaterSplash = useCallback(() => {
    if (prefersReducedMotion) return;
    playWaterSplashCue(readMutedPreference());
  }, [prefersReducedMotion]);

  const startPacingCues = useCallback(
    (modeId: ModeId, dramaLevel: DramaLevel, options?: PlanPacingCuesOptions) => {
      if (prefersReducedMotion || readMutedPreference()) {
        controllerRef.current?.cancelAll();
        return;
      }
      const timeline = resolveModePacingTimeline(
        modeId,
        dramaLevel,
        prefersReducedMotion
      );
      const plan = planPacingAudioCues(timeline, options);
      getController().start(plan);
    },
    [getController, prefersReducedMotion]
  );

  const stopPacingCues = useCallback(() => {
    controllerRef.current?.cancelAll();
    stopAllPacingAudio();
  }, []);

  const triggerCelebration = useCallback(
    (options?: TriggerCelebrationOptions) => {
      stopAllPacingAudio();
      if (options?.playSound !== false && !prefersReducedMotion) {
        playWinTone(readMutedPreference());
      }

      if (prefersReducedMotion) {
        return;
      }

      const cleanup = launchConfettiBurst({ reducedMotion: false });
      confettiCleanupsRef.current.add(cleanup);
    },
    [prefersReducedMotion]
  );

  return {
    isMuted,
    setMuted,
    toggleMute,
    triggerTick,
    triggerPhaseCue,
    triggerDuckQuack,
    triggerWaterSplash,
    startPacingCues,
    stopPacingCues,
    triggerCelebration,
  };
}
