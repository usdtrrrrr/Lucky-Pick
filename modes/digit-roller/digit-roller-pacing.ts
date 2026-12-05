// modes/digit-roller/digit-roller-pacing.ts — Pure pacing lock schedule and crawl flap step-time calculator for Digit Roller
import {
  clampUnit,
  DEFAULT_DRAMA_LEVEL,
  getPhaseDurationMs,
  resolveModePacingTimeline,
  type DramaLevel,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";

export interface DigitLockSchedule {
  timeline: ResolvedPacingTimeline;
  slotCount: number;
  boardSpinupMs: number;
  finalCrawlStartMs: number;
  lockDelaysMs: number[];
  revealAtMs: number;
}

export function computeDigitLockSchedule(
  slotCount: number,
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): DigitLockSchedule {
  const timeline = resolveModePacingTimeline(
    "digit-roller",
    dramaLevel,
    reducedMotion
  );

  if (timeline.totalMs <= 0 || slotCount <= 0) {
    return {
      timeline,
      slotCount,
      boardSpinupMs: 0,
      finalCrawlStartMs: 0,
      lockDelaysMs: Array.from({ length: Math.max(0, slotCount) }, () => 0),
      revealAtMs: 0,
    };
  }

  const dSpinup = getPhaseDurationMs(timeline, "board-spinup");
  const dLeading = getPhaseDurationMs(timeline, "leading-digits-lock");
  const dFinalCrawl = getPhaseDurationMs(timeline, "final-digit-crawl");
  const finalLockMs = dSpinup + dLeading + dFinalCrawl;

  if (slotCount === 1) {
    return {
      timeline,
      slotCount,
      boardSpinupMs: dSpinup,
      finalCrawlStartMs: dSpinup + Math.round(dLeading * 0.5),
      lockDelaysMs: [finalLockMs],
      revealAtMs: timeline.totalMs,
    };
  }

  const leadingCount = slotCount - 1;
  const lockDelaysMs: number[] = [];
  for (let i = 0; i < leadingCount; i += 1) {
    const frac = (i + 1) / leadingCount;
    lockDelaysMs.push(Math.round(dSpinup + frac * dLeading));
  }
  lockDelaysMs.push(finalLockMs);

  return {
    timeline,
    slotCount,
    boardSpinupMs: dSpinup,
    finalCrawlStartMs: dSpinup + dLeading,
    lockDelaysMs,
    revealAtMs: timeline.totalMs,
  };
}

/**
 * Generates ascending step timestamps (in ms from roll start) for a split-flap column.
 * When `isLastSlot` is true, the final neighbor steps widen progressively using an inverse
 * crawl curve so the last digit decelerates visibly through its neighbors before locking.
 */
export function computeSlotFlapStepTimesMs(
  targetStripIndex: number,
  lockDelayMs: number,
  crawlStartMs: number,
  isLastSlot: boolean
): number[] {
  if (targetStripIndex <= 0 || lockDelayMs <= 0) {
    return [];
  }

  const endMs = Math.max(40, lockDelayMs - 24);
  if (!isLastSlot || targetStripIndex < 6) {
    return Array.from({ length: targetStripIndex }, (_, idx) => {
      const p = (idx + 1) / targetStripIndex;
      return Math.round(p * endMs);
    });
  }

  const crawlSteps = Math.min(8, Math.max(4, Math.floor(targetStripIndex * 0.35)));
  const fastSteps = targetStripIndex - crawlSteps;
  const effectiveCrawlStart = Math.min(
    Math.max(crawlStartMs, Math.round(endMs * 0.35)),
    Math.max(0, endMs - crawlSteps * 90)
  );
  const crawlWindow = Math.max(120, endMs - effectiveCrawlStart);

  const times: number[] = [];
  for (let i = 1; i <= fastSteps; i += 1) {
    const p = i / Math.max(1, fastSteps);
    times.push(Math.round(p * effectiveCrawlStart));
  }

  // Convex time curve: small gaps at first, progressively wider gaps as final digit crawls to lock
  for (let j = 1; j <= crawlSteps; j += 1) {
    const u = clampUnit(j / crawlSteps);
    const slowProgress = Math.pow(u, 2.6);
    times.push(Math.round(effectiveCrawlStart + slowProgress * crawlWindow));
  }

  return times;
}
