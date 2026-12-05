// modes/team-splitter/team-splitter-pacing.ts — Drama-scaled dealing schedule with dense-tier bursts and ~2.5s pause before the last card of each team
import {
  DEFAULT_DRAMA_LEVEL,
  getPhaseDurationMs,
  resolveModePacingTimeline,
  type DramaLevel,
  type ResolvedPacingTimeline,
} from "@/lib/pacing";
import type { DensityTier } from "@/types";

export type TeamSplitPhase =
  | "ready"
  | "dealing"
  | "suspense"
  | "final-cards"
  | "beat"
  | "complete";

export interface TeamSplitterDealEvent {
  cardIndex: number;
  atMs: number;
  stage: "opening" | "burst" | "final";
}

export interface TeamSplitterPacingSchedule {
  timeline: ResolvedPacingTimeline;
  dealOpeningMs: number;
  dealBurstsMs: number;
  lastCardPauseMs: number;
  finalCardsDealMs: number;
  revealBeatMs: number;
  pauseStartMs: number;
  pauseEndMs: number;
  beatStartMs: number;
  burstClusterSize: number;
  events: TeamSplitterDealEvent[];
  totalMs: number;
}

function distributeSequential(
  count: number,
  startMs: number,
  windowMs: number,
  startCardIndex: number,
  stage: TeamSplitterDealEvent["stage"]
): TeamSplitterDealEvent[] {
  if (count <= 0) return [];
  const step = windowMs / Math.max(1, count);
  return Array.from({ length: count }, (_, idx) => ({
    cardIndex: startCardIndex + idx,
    atMs: Math.round(startMs + (idx + 0.5) * step),
    stage,
  }));
}

function distributeInBursts(
  count: number,
  startMs: number,
  windowMs: number,
  startCardIndex: number,
  clusterSize: number
): TeamSplitterDealEvent[] {
  if (count <= 0) return [];
  if (clusterSize <= 1 || count <= clusterSize) {
    return distributeSequential(count, startMs, windowMs, startCardIndex, "burst");
  }

  // Intra-burst gaps are compact (1u) while gaps between bursts leave breathing room (4.5u)
  const weights: number[] = [];
  for (let i = 0; i < count; i += 1) {
    if (i === 0) {
      weights.push(1.5);
    } else if (i % clusterSize === 0) {
      weights.push(4.5);
    } else {
      weights.push(1);
    }
  }

  const totalWeight = weights.reduce((acc, w) => acc + w, 0) + 1.5;
  let running = 0;
  return weights.map((weight, idx) => {
    running += weight;
    return {
      cardIndex: startCardIndex + idx,
      atMs: Math.round(startMs + (running / totalWeight) * windowMs),
      stage: "burst",
    };
  });
}

export function computeTeamSplitterPacingSchedule(
  totalCards: number,
  teamCount: number,
  densityTier: DensityTier = "comfortable",
  dramaLevel: DramaLevel = DEFAULT_DRAMA_LEVEL,
  reducedMotion = false
): TeamSplitterPacingSchedule {
  const timeline = resolveModePacingTimeline(
    "team-splitter",
    dramaLevel,
    reducedMotion
  );

  if (timeline.totalMs <= 0 || totalCards <= 0) {
    return {
      timeline,
      dealOpeningMs: 0,
      dealBurstsMs: 0,
      lastCardPauseMs: 0,
      finalCardsDealMs: 0,
      revealBeatMs: 0,
      pauseStartMs: 0,
      pauseEndMs: 0,
      beatStartMs: 0,
      burstClusterSize: 1,
      events: [],
      totalMs: 0,
    };
  }

  const dealOpeningMs = getPhaseDurationMs(timeline, "deal-opening");
  const dealBurstsMs = getPhaseDurationMs(timeline, "deal-bursts");
  const lastCardPauseMs = getPhaseDurationMs(timeline, "last-card-pause");
  const finalCardsDealMs = getPhaseDurationMs(timeline, "final-cards-deal");
  const revealBeatMs = getPhaseDurationMs(timeline, "reveal-beat");

  const pauseStartMs = dealOpeningMs + dealBurstsMs;
  const pauseEndMs = pauseStartMs + lastCardPauseMs;
  const beatStartMs = pauseEndMs + finalCardsDealMs;

  // Last card of each team belongs to the final round of up to teamCount cards
  const finalCardsCount = Math.min(teamCount, totalCards);
  const preFinalCount = Math.max(0, totalCards - finalCardsCount);

  const openingCount =
    preFinalCount > 1
      ? Math.max(1, Math.min(teamCount, Math.ceil(preFinalCount * 0.35)))
      : preFinalCount;
  const burstCount = Math.max(0, preFinalCount - openingCount);

  const burstClusterSize =
    densityTier === "dense" || totalCards >= 24
      ? 3
      : densityTier === "compact" || totalCards >= 12
        ? 2
        : 1;

  const openingEvents = distributeSequential(
    openingCount,
    0,
    dealOpeningMs,
    0,
    "opening"
  );
  const burstEvents = distributeInBursts(
    burstCount,
    dealOpeningMs,
    dealBurstsMs,
    openingCount,
    burstClusterSize
  );
  const finalEvents = distributeSequential(
    finalCardsCount,
    pauseEndMs,
    finalCardsDealMs,
    preFinalCount,
    "final"
  );

  return {
    timeline,
    dealOpeningMs,
    dealBurstsMs,
    lastCardPauseMs,
    finalCardsDealMs,
    revealBeatMs,
    pauseStartMs,
    pauseEndMs,
    beatStartMs,
    burstClusterSize,
    events: [...openingEvents, ...burstEvents, ...finalEvents],
    totalMs: timeline.totalMs,
  };
}
