import type { Pool } from "@/types";
import {
  MAX_PLINKO_SLOTS,
  PLINKO_PEG_ROWS,
  runPlinko,
  samplePlinkoSlots,
  secureRandomUnit,
  type PlinkoDropPlan,
  type PlinkoPeg,
  type PlinkoSegment,
  type PlinkoSlot,
} from "./plinko.logic";

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function buildPlinkoPegs(): PlinkoPeg[] {
  const pegs: PlinkoPeg[] = [];
  const startY = 0.16;
  const endY = 0.74;
  const rowStepY = (endY - startY) / (PLINKO_PEG_ROWS - 1);

  for (let row = 0; row < PLINKO_PEG_ROWS; row++) {
    const isEven = row % 2 === 0;
    const cols = isEven ? 9 : 10;
    const marginX = isEven ? 0.08 : 0.04;
    const spanX = 1 - marginX * 2;
    const y = startY + row * rowStepY;

    for (let col = 0; col < cols; col++) {
      const x = marginX + (col / (cols - 1)) * spanX;
      pegs.push({ key: `r${row}-c${col}`, row, x, y });
    }
  }

  return pegs;
}

function findNearestPeg(
  pegs: PlinkoPeg[],
  row: number,
  targetX: number
): PlinkoPeg {
  const rowPegs = pegs.filter((peg) => peg.row === row);
  let best = rowPegs[0];
  let bestDist = Math.abs(best.x - targetX);

  for (const peg of rowPegs) {
    const dist = Math.abs(peg.x - targetX);
    if (dist < bestDist) {
      best = peg;
      bestDist = dist;
    }
  }

  return best;
}

export function resolvePlinkoSlotAtX(
  slots: PlinkoSlot[],
  x: number
): PlinkoSlot | null {
  const clamped = clamp(x, 0, 0.999999);
  for (const slot of slots) {
    if (clamped >= slot.startX && clamped <= slot.endX) {
      return slot;
    }
  }
  return slots[slots.length - 1] ?? null;
}

export function createPlinkoDropPlan(
  pool: Pool,
  rng: () => number = secureRandomUnit
): PlinkoDropPlan {
  const result = runPlinko(pool, undefined, rng);
  const winner = result.selectedItems[0];
  const slots = samplePlinkoSlots(pool.items, MAX_PLINKO_SLOTS, winner.id, rng);
  const winningSlotIndex = slots.findIndex((s) => s.item.id === winner.id);
  const winningSlot = slots[winningSlotIndex];
  const pegs = buildPlinkoPegs();

  const neighborSlot =
    winningSlotIndex > 0
      ? slots[winningSlotIndex - 1]
      : slots[Math.min(slots.length - 1, winningSlotIndex + 1)];
  const nearMissX = neighborSlot
    ? clamp(
        winningSlot.centerX +
          Math.sign(neighborSlot.centerX - winningSlot.centerX) *
            Math.min(0.16, Math.abs(neighborSlot.centerX - winningSlot.centerX) * 0.72),
        0.07,
        0.93
      )
    : winningSlot.centerX;

  const startX = clamp(0.5 + (rng() - 0.5) * 0.08, 0.42, 0.58);
  const segments: PlinkoSegment[] = [];
  let prevX = startX;
  let prevY = 0.05;

  for (let row = 0; row < PLINKO_PEG_ROWS; row++) {
    const progress = (row + 1) / (PLINKO_PEG_ROWS + 1);
    const guideX =
      row >= 4 && row <= 6
        ? nearMissX
        : startX + (winningSlot.centerX - startX) * progress;
    const jitter = (rng() - 0.5) * (row < 4 ? 0.14 : 0.05);
    const peg = findNearestPeg(pegs, row, clamp(guideX + jitter, 0.07, 0.93));
    const hitX = clamp(peg.x + (rng() >= 0.5 ? 0.014 : -0.014), 0.05, 0.95);
    const hitY = peg.y - 0.015;

    segments.push({
      fromX: prevX,
      fromY: prevY,
      toX: hitX,
      toY: hitY,
      arcLift: row === 0 ? 0.008 : 0.032,
      durationMs: 185 + row * 12,
      pegKey: peg.key,
      isFinalBounce: false,
    });

    prevX = hitX;
    prevY = hitY;
  }

  const slotSafeHalf = Math.max(0.008, (winningSlot.endX - winningSlot.startX) * 0.28);
  const finalX = clamp(
    winningSlot.centerX + (rng() - 0.5) * slotSafeHalf,
    winningSlot.startX + 0.004,
    winningSlot.endX - 0.004
  );

  segments.push({
    fromX: prevX,
    fromY: prevY,
    toX: finalX,
    toY: 0.89,
    arcLift: 0.055,
    durationMs: 680,
    pegKey: null,
    isFinalBounce: true,
  });

  return {
    result,
    slots,
    winningSlotIndex,
    pegs,
    segments,
    wasSampled: pool.items.length > MAX_PLINKO_SLOTS,
  };
}
