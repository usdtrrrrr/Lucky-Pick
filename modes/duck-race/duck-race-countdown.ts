// modes/duck-race/duck-race-countdown.ts — Type contracts and 3-2-1-GO countdown scheduler for useDuckRace
import type { ModePickResult, PoolItem } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import type {
  DuckLane,
  RaceCommentaryEvent,
} from "./duck-race.logic";
import type {
  CountdownStepValue,
  DuckRacePacingSchedule,
} from "./duck-race-pacing";

export type DuckRacePhase =
  | "ready"
  | "countdown"
  | "racing"
  | "photo-finish"
  | "reveal-beat"
  | "finished";

export interface UseDuckRaceOptions extends ModeRendererProps {
  onTick?: () => void;
  onQuack?: () => void;
  onSplash?: () => void;
}

export interface UseDuckRaceResult {
  phase: DuckRacePhase;
  countdown: CountdownStepValue | null;
  lanes: DuckLane[];
  positionsByItemId: Record<string, number>;
  yByItemId: Record<string, number>;
  speedsByItemId: Record<string, number>;
  bumpingByItemId: Record<string, boolean>;
  elapsedMs: number;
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
  skipRace: () => void;
}

export function scheduleDuckCountdown(
  schedule: DuckRacePacingSchedule,
  runId: number,
  isRunActive: (id: number) => boolean,
  scheduleTimeout: (fn: () => void, delayMs: number) => void,
  onStep: (step: CountdownStepValue) => void,
  onStartRace: () => void
): void {
  for (const step of schedule.countdownStepOffsetsMs) {
    if (step.atMs === 0) continue;
    scheduleTimeout(() => {
      if (!isRunActive(runId)) return;
      onStep(step.value);
    }, step.atMs);
  }

  scheduleTimeout(() => {
    if (!isRunActive(runId)) return;
    onStartRace();
  }, schedule.countdownMs);
}

export function buildReadyDuckFrame(lanes: DuckLane[]) {
  const count = Math.max(1, lanes.length);
  return {
    positionsByItemId: Object.fromEntries(lanes.map((l) => [l.item.id, 0])),
    yByItemId: Object.fromEntries(
      lanes.map((l, idx) => [l.item.id, 0.08 + (0.84 * (idx + 0.5)) / count])
    ),
    speedsByItemId: Object.fromEntries(lanes.map((l) => [l.item.id, 0])),
    bumpingByItemId: Object.fromEntries(lanes.map((l) => [l.item.id, false])),
    rankings: lanes,
    leaderId: null,
    activeCommentary: null,
    isSlowMotion: false,
  };
}
