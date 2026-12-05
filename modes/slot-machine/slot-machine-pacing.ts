// modes/slot-machine/slot-machine-pacing.ts — Pacing timeline helper and near-miss strip ordering for Slot Machine
import {
  DEFAULT_DRAMA_LEVEL,
  getPhaseDurationMs,
  resolveModePacingTimeline,
  type DramaLevel,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";
import type { PoolItem } from "@/types";

export const SLOT_MACHINE_MODE_ID = "slot-machine";

export interface SlotPacingSchedule {
  timeline: ResolvedPacingTimeline;
  leverPullMs: number;
  reelStopAtMs: readonly [number, number, number];
  reelStartDelaySec: number;
  reelSpinDurationsSec: readonly [number, number, number];
  revealAtMs: number;
}

export function computeSlotPacingSchedule(
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): SlotPacingSchedule {
  const timeline = resolveModePacingTimeline(
    SLOT_MACHINE_MODE_ID,
    dramaLevel,
    reducedMotion
  );

  if (timeline.totalMs <= 0) {
    return {
      timeline,
      leverPullMs: 0,
      reelStopAtMs: [0, 0, 0],
      reelStartDelaySec: 0,
      reelSpinDurationsSec: [0.01, 0.01, 0.01],
      revealAtMs: 0,
    };
  }

  const leverPullMs = getPhaseDurationMs(timeline, "lever-pull");
  const dReel1 = getPhaseDurationMs(timeline, "reel-1-stop");
  const dReel2 = getPhaseDurationMs(timeline, "reel-2-stop");
  const dReel3 = getPhaseDurationMs(timeline, "reel-3-crawl");

  const stop1 = leverPullMs + dReel1;
  const stop2 = stop1 + dReel2;
  const stop3 = stop2 + dReel3;

  return {
    timeline,
    leverPullMs,
    reelStopAtMs: [stop1, stop2, stop3],
    reelStartDelaySec: leverPullMs / 1000,
    reelSpinDurationsSec: [
      Math.max(0.05, dReel1 / 1000),
      Math.max(0.05, (dReel1 + dReel2) / 1000),
      Math.max(0.05, (dReel1 + dReel2 + dReel3) / 1000),
    ],
    revealAtMs: timeline.totalMs,
  };
}

/**
 * Ensures the slot immediately preceding `winner` on Reel 3 is a different item
 * whenever the pool has >= 2 distinct items, creating a visible near-miss crawl.
 */
export function ensureNearMissBeforeWinner(
  filler: PoolItem[],
  items: PoolItem[],
  winner: PoolItem
): PoolItem[] {
  if (filler.length === 0 || items.length < 2) {
    return filler;
  }
  const decoy = items.find((item) => item.id !== winner.id);
  if (!decoy) {
    return filler;
  }
  const next = [...filler];
  if (next[next.length - 1]?.id === winner.id) {
    next[next.length - 1] = decoy;
  }
  return next;
}
