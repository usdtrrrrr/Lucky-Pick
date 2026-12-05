// modes/hot-potato/hot-potato-pacing.ts — Drama-scaled pass interval curve (0.7s start -> ~0.15s frenzy -> 0.6-1.2s final 3 passes + held beat)
import {
  DEFAULT_DRAMA_LEVEL,
  getDramaMultiplier,
  getPhaseDurationMs,
  resolveModePacingTimeline,
  type DramaLevel,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";

export interface HotPotatoPassTiming {
  delayMs: number;
  phase: "opening" | "frenzy" | "final-three";
}

export interface HotPotatoPacingSchedule {
  timeline: ResolvedPacingTimeline;
  openingIntervalsMs: number[];
  frenzyIntervalsMs: number[];
  finalThreeIntervalsMs: number[];
  allIntervalsMs: number[];
  preExplosionHoldMs: number;
  explosionBeatMs: number;
  totalMs: number;
}

const OPENING_FRACTIONS: readonly number[] = [
  700 / 2400,
  560 / 2400,
  450 / 2400,
  370 / 2400,
  320 / 2400,
];

const FINAL_THREE_FRACTIONS: readonly number[] = [
  720 / 2820,
  940 / 2820,
  1160 / 2820,
];

function normalizeToBudget(weights: number[], budgetMs: number): number[] {
  if (weights.length === 0 || budgetMs <= 0) {
    return weights.map(() => 0);
  }
  const sum = weights.reduce((acc, value) => acc + value, 0);
  const scaled = weights.map((value) =>
    Math.max(1, Math.round((value / sum) * budgetMs))
  );
  const scaledSum = scaled.reduce((acc, value) => acc + value, 0);
  const diff = budgetMs - scaledSum;
  scaled[scaled.length - 1] = Math.max(1, scaled[scaled.length - 1] + diff);
  return scaled;
}

export function computeHotPotatoPacingSchedule(
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false,
  rng: () => number = () => 0.5
): HotPotatoPacingSchedule {
  const timeline = resolveModePacingTimeline(
    "hot-potato",
    dramaLevel,
    reducedMotion
  );

  if (timeline.totalMs <= 0) {
    return {
      timeline,
      openingIntervalsMs: [],
      frenzyIntervalsMs: [],
      finalThreeIntervalsMs: [],
      allIntervalsMs: [],
      preExplosionHoldMs: 0,
      explosionBeatMs: 0,
      totalMs: 0,
    };
  }

  const mult = getDramaMultiplier(dramaLevel);
  const dOpen = getPhaseDurationMs(timeline, "opening-passes");
  const dFrenzy = getPhaseDurationMs(timeline, "frenzy-passes");
  const dFinalSection = getPhaseDurationMs(timeline, "final-three-passes");
  const explosionBeatMs = getPhaseDurationMs(timeline, "explosion-beat");

  const openingIntervalsMs = normalizeToBudget([...OPENING_FRACTIONS], dOpen);

  // Target ~150ms peak frenzy at Dramatic (scaled by drama multiplier), keeping pass count slightly unpredictable
  const unitRng = Math.min(Math.max(rng(), 0), 0.9999);
  const targetFrenzyAvgMs = Math.max(70, 175 * mult);
  const frenzyCount = Math.max(
    12,
    Math.min(36, Math.round(dFrenzy / targetFrenzyAvgMs) + Math.round((unitRng - 0.5) * 4))
  );
  const rawFrenzy = Array.from({ length: frenzyCount }, (_, idx) => {
    const p = idx / Math.max(1, frenzyCount - 1);
    const base = 240 - 95 * Math.sin(p * Math.PI * 0.85);
    const wave = 1 + (Math.sin((idx + 1) * 2.17 + unitRng * 6) * 0.08);
    return Math.max(120, base * wave);
  });
  const frenzyIntervalsMs = normalizeToBudget(rawFrenzy, dFrenzy);

  // Reserve a held tension beat (~26% of final-three-passes) while keeping all 3 pass intervals in 0.6s-1.2s at Dramatic
  const preExplosionHoldMs = Math.round(dFinalSection * 0.258);
  const finalPassesBudgetMs = Math.max(3, dFinalSection - preExplosionHoldMs);
  const finalThreeIntervalsMs = normalizeToBudget(
    [...FINAL_THREE_FRACTIONS],
    finalPassesBudgetMs
  );

  const allIntervalsMs = [
    ...openingIntervalsMs,
    ...frenzyIntervalsMs,
    ...finalThreeIntervalsMs,
  ];

  const totalMs =
    allIntervalsMs.reduce((acc, ms) => acc + ms, 0) +
    preExplosionHoldMs +
    explosionBeatMs;

  return {
    timeline,
    openingIntervalsMs,
    frenzyIntervalsMs,
    finalThreeIntervalsMs,
    allIntervalsMs,
    preExplosionHoldMs,
    explosionBeatMs,
    totalMs,
  };
}
