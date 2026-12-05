// lib/effects/pacing-cues.logic.ts — Pure phase-to-audio cue planner and cancellable cue timeline controller
import type {
  DramaLevel,
  PacingAudioCue,
  ResolvedPacingTimeline,
} from "@/lib/pacing";
import type { ModeId } from "@/types";

export interface ScheduledAudioCue {
  id: string;
  phaseIndex: number;
  phaseName: string;
  cue: PacingAudioCue;
  startMs: number;
  endMs: number;
  durationMs: number;
  emitsSound: boolean;
}

export interface SilenceWindow {
  phaseName: string;
  startMs: number;
  endMs: number;
}

export interface PacingCuePlan {
  modeId: ModeId;
  level: DramaLevel;
  totalMs: number;
  silenceWindows: SilenceWindow[];
  cues: ScheduledAudioCue[];
}

export interface PlanPacingCuesOptions {
  skipTickCues?: boolean;
  includeRevealWin?: boolean;
}

export interface PacingAudioDriver {
  triggerCue: (cue: PacingAudioCue, durationMs: number) => void;
  stopContinuous: () => void;
  stopAll: () => void;
}

export interface PacingTimerDriver {
  setTimeoutFn: (fn: () => void, delayMs: number) => unknown;
  clearTimeoutFn: (handle: unknown) => void;
}

const DEFAULT_TIMER_DRIVER: PacingTimerDriver = {
  setTimeoutFn: (fn, delayMs) => setTimeout(fn, delayMs),
  clearTimeoutFn: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
};

export function planPacingAudioCues(
  timeline: ResolvedPacingTimeline,
  options?: PlanPacingCuesOptions
): PacingCuePlan {
  if (timeline.reducedMotion || timeline.totalMs <= 0) {
    return {
      modeId: timeline.modeId,
      level: timeline.level,
      totalMs: 0,
      silenceWindows: [],
      cues: [],
    };
  }

  const skipTickCues = options?.skipTickCues ?? false;
  const includeRevealWin = options?.includeRevealWin ?? true;

  const silenceWindows: SilenceWindow[] = timeline.phases
    .filter((phase) => phase.cue === "silence" && phase.durationMs > 0)
    .map((phase) => ({
      phaseName: phase.name,
      startMs: phase.startMs,
      endMs: phase.endMs,
    }));

  const cues: ScheduledAudioCue[] = [];
  let hasExplicitWinCue = false;

  timeline.phases.forEach((phase, phaseIndex) => {
    if (!phase.cue || phase.durationMs <= 0) {
      return;
    }
    if (phase.cue === "tick" && skipTickCues) {
      return;
    }

    if (phase.cue === "silence") {
      cues.push({
        id: `${timeline.modeId}-${phaseIndex}-silence`,
        phaseIndex,
        phaseName: phase.name,
        cue: "silence",
        startMs: phase.startMs,
        endMs: phase.endMs,
        durationMs: phase.durationMs,
        emitsSound: false,
      });
      return;
    }

    // Clamp audible cue end so nothing overlaps any subsequent silence window
    let safeEndMs = phase.endMs;
    for (const silence of silenceWindows) {
      if (silence.startMs >= phase.startMs && safeEndMs > silence.startMs) {
        safeEndMs = silence.startMs;
      }
    }

    const safeDurationMs = Math.max(0, safeEndMs - phase.startMs);
    const insideSilence = silenceWindows.some(
      (s) => phase.startMs >= s.startMs && phase.startMs < s.endMs
    );
    if (safeDurationMs <= 0 || insideSilence) {
      return;
    }

    if (phase.cue === "win") {
      hasExplicitWinCue = true;
    }

    cues.push({
      id: `${timeline.modeId}-${phaseIndex}-${phase.cue}`,
      phaseIndex,
      phaseName: phase.name,
      cue: phase.cue,
      startMs: phase.startMs,
      endMs: safeEndMs,
      durationMs: safeDurationMs,
      emitsSound: true,
    });
  });

  if (includeRevealWin && !hasExplicitWinCue) {
    cues.push({
      id: `${timeline.modeId}-reveal-win`,
      phaseIndex: timeline.phases.length,
      phaseName: "reveal-win",
      cue: "win",
      startMs: timeline.totalMs,
      endMs: timeline.totalMs + 450,
      durationMs: 450,
      emitsSound: true,
    });
  }

  return {
    modeId: timeline.modeId,
    level: timeline.level,
    totalMs: timeline.totalMs,
    silenceWindows,
    cues,
  };
}

export interface PacingCueController {
  start: (plan: PacingCuePlan) => void;
  cancelAll: () => void;
  getPendingTimerCount: () => number;
  getFiredCues: () => ScheduledAudioCue[];
}

export function createPacingCueController(
  driver: PacingAudioDriver,
  timerDriver: PacingTimerDriver = DEFAULT_TIMER_DRIVER
): PacingCueController {
  const pendingTimers = new Set<unknown>();
  let runSeq = 0;
  let firedCues: ScheduledAudioCue[] = [];

  const cancelAll = () => {
    runSeq += 1;
    pendingTimers.forEach((handle) => timerDriver.clearTimeoutFn(handle));
    pendingTimers.clear();
    driver.stopAll();
  };

  const start = (plan: PacingCuePlan) => {
    cancelAll();
    const activeRun = runSeq;
    firedCues = [];

    if (plan.totalMs <= 0 || plan.cues.length === 0) {
      return;
    }

    for (const entry of plan.cues) {
      const dispatchCue = () => {
        if (runSeq !== activeRun) return;
        firedCues.push(entry);
        if (entry.cue === "silence") {
          driver.stopContinuous();
          return;
        }
        driver.triggerCue(entry.cue, entry.durationMs);
      };

      if (entry.startMs <= 0) {
        dispatchCue();
      } else {
        let handle: unknown = null;
        handle = timerDriver.setTimeoutFn(() => {
          pendingTimers.delete(handle);
          dispatchCue();
        }, entry.startMs);
        pendingTimers.add(handle);
      }
    }
  };

  return {
    start,
    cancelAll,
    getPendingTimerCount: () => pendingTimers.size,
    getFiredCues: () => [...firedCues],
  };
}
