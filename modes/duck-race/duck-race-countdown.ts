// modes/duck-race/duck-race-countdown.ts — Type contracts and countdown scheduler for useDuckRace
import type { ModePickResult, PoolItem } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import type {
  DuckLane,
  RaceCommentaryEvent,
} from "./duck-race.logic";
import { COUNTDOWN_STEP_MS } from "./duck-race-script";

export type DuckRacePhase =
  | "ready"
  | "countdown"
  | "racing"
  | "photo-finish"
  | "finished";

export interface UseDuckRaceOptions extends ModeRendererProps {
  onTick?: () => void;
}

export interface UseDuckRaceResult {
  phase: DuckRacePhase;
  countdown: 3 | 2 | 1 | null;
  lanes: DuckLane[];
  positionsByItemId: Record<string, number>;
  leaderId: string | null;
  rankings: DuckLane[];
  activeCommentary: RaceCommentaryEvent | null;
  isSlowMotion: boolean;
  isPhotoFinish: boolean;
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  lastResult: ModePickResult | null;
  runnerUpItem: PoolItem | null;
  finishGapSeconds: number | null;
  leadChangesCount: number;
  prefersReducedMotion: boolean;
  startRace: () => void;
}

export function scheduleDuckCountdown(
  runId: number,
  isRunActive: (id: number) => boolean,
  scheduleTimeout: (fn: () => void, delayMs: number) => void,
  onStep: (step: 2 | 1) => void,
  onGo: () => void
): void {
  const steps: Array<[number, 2 | 1 | "go"]> = [
    [COUNTDOWN_STEP_MS, 2],
    [COUNTDOWN_STEP_MS * 2, 1],
    [COUNTDOWN_STEP_MS * 3, "go"],
  ];

  for (const [delay, next] of steps) {
    scheduleTimeout(() => {
      if (!isRunActive(runId)) return;
      if (next === "go") {
        onGo();
      } else {
        onStep(next);
      }
    }, delay);
  }
}
