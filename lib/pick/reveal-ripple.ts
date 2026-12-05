// lib/pick/reveal-ripple.ts — Pure outward grid ripple ordering and <=3s pacing schedule for revealed stages
import { DEFAULT_DRAMA_LEVEL, getScaledDurationMs, type DramaLevel } from "@/lib/pacing";

export const MAX_RIPPLE_WAVE_MS = 3000;
export const POST_RIPPLE_HOLD_MS = 1000;

export interface RippleStep {
  index: number;
  row: number;
  col: number;
  distance: number;
  stepOrder: number;
  delayMs: number;
}

export interface RippleScheduleOptions {
  winnerIndex: number;
  columns: number;
  totalCount: number;
  dramaLevel?: DramaLevel;
  reducedMotion?: boolean;
  revealRestEnabled?: boolean;
}

export interface RippleSchedule {
  steps: RippleStep[];
  waveTotalMs: number;
  presentationDelayMs: number;
}

export function computeRippleOrder(
  winnerIndex: number,
  columns: number,
  totalCount: number
): Omit<RippleStep, "delayMs">[] {
  const safeCount = Math.max(0, Math.floor(totalCount));
  const safeCols = Math.max(1, Math.floor(columns));
  if (safeCount <= 1 || winnerIndex < 0 || winnerIndex >= safeCount) return [];

  const winRow = Math.floor(winnerIndex / safeCols);
  const winCol = winnerIndex % safeCols;
  const entries: Array<{
    index: number;
    row: number;
    col: number;
    distance: number;
    manhattan: number;
  }> = [];

  for (let index = 0; index < safeCount; index += 1) {
    if (index === winnerIndex) continue;
    const row = Math.floor(index / safeCols);
    const col = index % safeCols;
    const dx = col - winCol;
    const dy = row - winRow;
    entries.push({
      index,
      row,
      col,
      distance: Math.hypot(dx, dy),
      manhattan: Math.abs(dx) + Math.abs(dy),
    });
  }

  entries.sort((a, b) => {
    if (Math.abs(a.distance - b.distance) > 1e-6) return a.distance - b.distance;
    if (a.manhattan !== b.manhattan) return a.manhattan - b.manhattan;
    return a.index - b.index;
  });

  return entries.map((entry, stepOrder) => ({
    index: entry.index,
    row: entry.row,
    col: entry.col,
    distance: entry.distance,
    stepOrder,
  }));
}

export function computeRippleWaveDurationMs(
  remainingCount: number,
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): number {
  if (reducedMotion || remainingCount <= 0) return 0;
  // Base dramatic duration grows smoothly with item count (1.0s at 2 items up to 2.75s at 60 items).
  const baseMs = Math.round(900 + Math.min(1, remainingCount / 59) * 1850);
  const scaled = getScaledDurationMs(baseMs, dramaLevel, false);
  return Math.min(MAX_RIPPLE_WAVE_MS, scaled);
}

export function computeRippleSchedule({
  winnerIndex,
  columns,
  totalCount,
  dramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false,
  revealRestEnabled = true,
}: RippleScheduleOptions): RippleSchedule {
  if (!revealRestEnabled || totalCount <= 1) {
    return { steps: [], waveTotalMs: 0, presentationDelayMs: 0 };
  }

  const ordered = computeRippleOrder(winnerIndex, columns, totalCount);
  const waveTotalMs = computeRippleWaveDurationMs(ordered.length, dramaLevel, reducedMotion);
  const maxDist = Math.max(1e-6, ordered[ordered.length - 1]?.distance ?? 1);

  const steps: RippleStep[] = ordered.map((item) => ({
    ...item,
    delayMs:
      waveTotalMs <= 0 ? 0 : Math.round((item.distance / maxDist) * waveTotalMs),
  }));

  return {
    steps,
    waveTotalMs,
    presentationDelayMs: waveTotalMs + POST_RIPPLE_HOLD_MS,
  };
}
