// modes/claw-machine/claw-capsule-layout.ts — Pure layered hexagonal capsule pile layout inside the claw cabinet
import type { PoolItem } from "@/types";

export const CHUTE_X_PERCENT = 10;
export const CLAW_HEAD_TOP_PX = 48;

export const CAPSULE_COLORS: readonly string[] = [
  "#10b981",
  "#0ea5e9",
  "#f59e0b",
  "#e11d48",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#ec4899",
  "#84cc16",
];

export interface ClawCapsulePlacement {
  slotIndex: number;
  item: PoolItem;
  weight: number;
  probability: number;
  xPx: number;
  yPx: number;
  xPercent: number;
  bottomPx: number;
  radiusPx: number;
  rowIndex: number;
  clawDropPx: number;
  accentHex: string;
}

export interface ClawCabinetLayout {
  cabinetWidth: number;
  cabinetHeight: number;
  pitLeftPx: number;
  pitRightPx: number;
  floorYPx: number;
  capsuleRadiusPx: number;
  rowCount: number;
  capsules: ClawCapsulePlacement[];
}

function getItemWeight(item: PoolItem): number {
  return typeof item.weight === "number" && Number.isFinite(item.weight) && item.weight > 0
    ? item.weight
    : 1;
}

function countCapacityForRadius(
  radius: number,
  pitWidth: number,
  maxPileHeight: number
): { capacity: number; evenCols: number; oddCols: number; maxRows: number } {
  const diameter = radius * 2;
  const stepX = diameter * 1.02;
  const stepY = diameter * 0.87;
  const evenCols = Math.max(1, Math.floor((pitWidth - diameter) / stepX) + 1);
  const oddCols = Math.max(1, Math.floor((pitWidth - diameter - stepX * 0.5) / stepX) + 1);
  const maxRows = Math.max(1, Math.floor((maxPileHeight - diameter) / stepY) + 1);

  let capacity = 0;
  for (let row = 0; row < maxRows; row++) {
    capacity += row % 2 === 0 ? evenCols : oddCols;
  }
  return { capacity, evenCols, oddCols, maxRows };
}

export function computeClawCapsulePile(
  items: PoolItem[],
  cabinetWidth: number,
  cabinetHeight: number
): ClawCabinetLayout {
  const safeW = Math.max(300, cabinetWidth);
  const safeH = Math.max(240, cabinetHeight);
  const pitLeftPx = Math.max(84, Math.round(safeW * 0.19)) + 8;
  const pitRightPx = safeW - 12;
  const pitWidth = Math.max(140, pitRightPx - pitLeftPx);
  const floorYPx = safeH - 12;
  const maxPileHeight = Math.max(76, Math.round(safeH * 0.46));

  const count = items.length;
  const maxRadius = count <= 12 ? 21 : count <= 30 ? 17 : 15;
  let chosenRadius = 7;

  for (let r = maxRadius; r >= 7; r -= 0.5) {
    const { capacity } = countCapacityForRadius(r, pitWidth, maxPileHeight);
    if (capacity >= count) {
      chosenRadius = r;
      break;
    }
  }

  const diameter = chosenRadius * 2;
  const stepX = diameter * 1.02;
  const stepY = diameter * 0.87;
  const { evenCols, oddCols } = countCapacityForRadius(chosenRadius, pitWidth, maxPileHeight);

  const totalWeight = items.reduce((sum, item) => sum + getItemWeight(item), 0);
  const placements: ClawCapsulePlacement[] = [];

  let remaining = count;
  let itemIdx = 0;
  let rowIndex = 0;

  while (remaining > 0) {
    const rowCap = rowIndex % 2 === 0 ? evenCols : oddCols;
    const inThisRow = Math.min(remaining, rowCap);
    const rowSpan = (inThisRow - 1) * stepX;
    const baseStartX =
      pitLeftPx + chosenRadius + Math.max(0, (pitWidth - diameter - rowSpan) / 2);
    const rowCenterY = floorYPx - chosenRadius - rowIndex * stepY;

    for (let col = 0; col < inThisRow; col++) {
      const item = items[itemIdx];
      const weight = getItemWeight(item);
      const rawX = baseStartX + col * stepX;
      const xPx = Math.min(pitRightPx - chosenRadius, Math.max(pitLeftPx + chosenRadius, rawX));
      const yPx = Math.max(floorYPx - maxPileHeight + chosenRadius, rowCenterY);
      const xPercent = (xPx / safeW) * 100;
      const bottomPx = safeH - (yPx + chosenRadius);
      const clawDropPx = Math.max(24, Math.round(yPx - chosenRadius - CLAW_HEAD_TOP_PX));

      placements.push({
        slotIndex: itemIdx,
        item,
        weight,
        probability: totalWeight > 0 ? weight / totalWeight : 0,
        xPx,
        yPx,
        xPercent,
        bottomPx,
        radiusPx: chosenRadius,
        rowIndex,
        clawDropPx,
        accentHex: CAPSULE_COLORS[itemIdx % CAPSULE_COLORS.length],
      });
      itemIdx += 1;
    }

    remaining -= inThisRow;
    rowIndex += 1;
  }

  return {
    cabinetWidth: safeW,
    cabinetHeight: safeH,
    pitLeftPx,
    pitRightPx,
    floorYPx,
    capsuleRadiusPx: chosenRadius,
    rowCount: rowIndex,
    capsules: placements,
  };
}
