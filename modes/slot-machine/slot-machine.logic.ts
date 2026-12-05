// modes/slot-machine/slot-machine.logic.ts — Spin planning and reel strip generation for casino slot machine
import { DEFAULT_DRAMA_LEVEL, type DramaLevel } from "@/lib/pacing";
import type { Pool, PoolItem } from "@/types";
import {
  computeSlotPacingSchedule,
  ensureNearMissBeforeWinner,
} from "./slot-machine-pacing";
import {
  createSplitSpinReels,
  extractDistinctNameParts,
  SPLIT_REEL_LABELS,
} from "./slot-machine-split.logic";
import {
  computeSlotMachineProbabilities,
  getSlotItemWeight,
  pickWeightedSlotItem,
  runSlotMachine,
  secureRandomInt,
  secureRandomUnit,
  SLOT_MACHINE_MODE_ID,
  SLOT_REEL_COUNT,
  SLOT_REEL_DURATIONS_SEC,
  SLOT_ROW_HEIGHT_PX,
  type ReelPlan,
  type SlotPacingSchedule,
  type SlotSpinPlan,
} from "./slot-probability.logic";

export {
  computeSlotMachineProbabilities,
  getSlotItemWeight,
  pickWeightedSlotItem,
  runSlotMachine,
  secureRandomInt,
  secureRandomUnit,
  SLOT_MACHINE_MODE_ID,
  SLOT_REEL_COUNT,
  SLOT_REEL_DURATIONS_SEC,
  SLOT_ROW_HEIGHT_PX,
};
export type { ReelPlan, SlotPacingSchedule, SlotSpinPlan };

function getLeadWindow(
  items: PoolItem[],
  reelIndex: number,
  prev?: ReelPlan
): Array<{ id: string; label: string }> {
  if (prev) {
    return prev.strip.slice(Math.max(0, prev.targetIndex - 1), prev.targetIndex + 2);
  }
  return [
    items[reelIndex % items.length],
    items[(reelIndex + 1) % items.length],
    items[(reelIndex + 2) % items.length],
  ];
}

export function buildInitialReels(items: PoolItem[], splitMode = false): ReelPlan[] {
  if (items.length < 2) return [];
  if (splitMode) {
    const distinct = extractDistinctNameParts(items);
    const pools = [distinct.surnames, distinct.middles, distinct.givens];
    return Array.from({ length: SLOT_REEL_COUNT }, (_, reelIndex) => {
      const partList = pools[reelIndex];
      const strip = [
        { id: `init-${reelIndex}-0`, label: partList[0] ?? "—" },
        { id: `init-${reelIndex}-1`, label: partList[1 % partList.length] ?? partList[0] ?? "—" },
        { id: `init-${reelIndex}-2`, label: partList[2 % partList.length] ?? partList[0] ?? "—" },
      ];
      return {
        reelIndex,
        reelTitle: SPLIT_REEL_LABELS[reelIndex],
        strip,
        startIndex: 1,
        targetIndex: 1,
        landingItem: strip[1],
        startDelaySeconds: 0,
        durationSeconds: 0,
        rowHeightPx: SLOT_ROW_HEIGHT_PX,
        startY: 0,
        targetY: 0,
      };
    });
  }

  return Array.from({ length: SLOT_REEL_COUNT }, (_, reelIndex) => {
    const strip = getLeadWindow(items, reelIndex);
    return {
      reelIndex,
      reelTitle: `Drum ${reelIndex + 1}`,
      strip,
      startIndex: 1,
      targetIndex: 1,
      landingItem: strip[1],
      startDelaySeconds: 0,
      durationSeconds: 0,
      rowHeightPx: SLOT_ROW_HEIGHT_PX,
      startY: 0,
      targetY: 0,
    };
  });
}

function buildFillerSequence(items: PoolItem[], count: number, rng?: () => number): PoolItem[] {
  return Array.from({ length: count }, () => items[secureRandomInt(items.length, rng)]);
}

export function createSlotSpinPlan(
  pool: Pool,
  previousReels: ReelPlan[] = [],
  reducedMotion = false,
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  splitMode = false,
  rng?: () => number
): SlotSpinPlan {
  const result = runSlotMachine(pool, undefined, rng);
  const winner = result.selectedItems[0];
  const schedule = computeSlotPacingSchedule(dramaLevel, reducedMotion);

  if (splitMode) {
    const { reels, isTease, winnerParts } = createSplitSpinReels(
      pool.items,
      winner,
      previousReels,
      schedule.reelSpinDurationsSec,
      schedule.reelStartDelaySec,
      reducedMotion,
      rng
    );
    return { result, reels, schedule, isTease, winnerParts, isSplitMode: true };
  }

  const fillerCounts = [14, 20, 32];
  const reels = Array.from({ length: SLOT_REEL_COUNT }, (_, reelIndex) => {
    const leadWindow = getLeadWindow(pool.items, reelIndex, previousReels[reelIndex]);
    const rawFiller = buildFillerSequence(
      pool.items,
      schedule.timeline.totalMs <= 0 ? 2 : fillerCounts[reelIndex],
      rng
    );
    const filler =
      reelIndex === 2
        ? ensureNearMissBeforeWinner(rawFiller, pool.items, winner)
        : rawFiller;
    const afterIndex =
      (pool.items.findIndex((item) => item.id === winner.id) + 1) % pool.items.length;
    const strip = [...leadWindow, ...filler, winner, pool.items[afterIndex]];
    const startIndex = 1;
    const targetIndex = strip.length - 2;

    return {
      reelIndex,
      reelTitle: `Drum ${reelIndex + 1}`,
      strip,
      startIndex,
      targetIndex,
      landingItem: winner,
      startDelaySeconds: schedule.reelStartDelaySec,
      durationSeconds: schedule.reelSpinDurationsSec[reelIndex],
      rowHeightPx: SLOT_ROW_HEIGHT_PX,
      startY: -(startIndex - 1) * SLOT_ROW_HEIGHT_PX,
      targetY: -(targetIndex - 1) * SLOT_ROW_HEIGHT_PX,
    };
  });

  return { result, reels, schedule, isSplitMode: false };
}
