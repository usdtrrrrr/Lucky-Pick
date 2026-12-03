import type { Pool, PoolItem } from "@/types";
import {
  clampUnit,
  MAX_DUCK_LANES,
  RACE_CHECKPOINTS,
  runDuckRace,
  sampleDuckRaceLanes,
  secureRandomUnit,
  SLOW_MOTION_START_PROGRESS,
  type DuckLane,
  type DuckRacePlan,
  type RaceCommentaryEvent,
  type RaceFrameSnapshot,
  type RaceKeyframe,
} from "./duck-race.logic";

export const COUNTDOWN_STEP_MS = 620;
export const FAST_STAGE_MS = 3200;
export const SLOW_MO_STAGE_MS = 2200;
export const PHOTO_FINISH_MS = 1150;

export function mapElapsedToRaceProgress(elapsedMs: number): number {
  if (elapsedMs <= FAST_STAGE_MS) {
    return (Math.max(0, elapsedMs) / FAST_STAGE_MS) * SLOW_MOTION_START_PROGRESS;
  }
  const slowElapsed = Math.min(SLOW_MO_STAGE_MS, elapsedMs - FAST_STAGE_MS);
  const slowRatio = slowElapsed / SLOW_MO_STAGE_MS;
  return (
    SLOW_MOTION_START_PROGRESS + slowRatio * (1 - SLOW_MOTION_START_PROGRESS)
  );
}

function buildCommentaryTimeline(
  winner: PoolItem,
  rival: PoolItem,
  challenger: PoolItem | null,
  gapSeconds: number
): RaceCommentaryEvent[] {
  return [
    {
      atProgress: 0,
      headline: "Clean splashdown off the starting blocks",
      detail: `${rival.label} bursts out fastest while the pack settles into lanes.`,
    },
    {
      atProgress: 0.22,
      headline: challenger
        ? `${challenger.label} surges to the front`
        : `${rival.label} holds the early pace`,
      detail: `${winner.label} drafts close behind the early leader.`,
    },
    {
      atProgress: 0.4,
      headline: `Lead change: ${winner.label} overtakes`,
      detail: `${winner.label} slips past ${rival.label} at the midway buoy.`,
    },
    {
      atProgress: 0.56,
      headline: `Counter-overtake by ${rival.label}`,
      detail: `${rival.label} reclaims first place heading toward the back stretch.`,
    },
    {
      atProgress: SLOW_MOTION_START_PROGRESS,
      headline: "Final-stretch slow motion engaged",
      detail: `${winner.label} draws level with ${rival.label} inches from the tape.`,
    },
    {
      atProgress: 0.98,
      headline: `Photo finish: ${winner.label} takes first`,
      detail: `${winner.label} edges ${rival.label} by +${gapSeconds.toFixed(2)}s at the line.`,
    },
  ];
}

function buildOtherDuckTrack(
  winnerTrack: number[],
  rivalTrack: number[],
  rng: () => number
): number[] {
  const finishPos = 0.81 + clampUnit(rng(), 0, 0.999) * 0.142;
  const track: number[] = [0];

  for (let k = 1; k < RACE_CHECKPOINTS.length - 1; k++) {
    const prev = track[k - 1];
    const maxAtStep = Math.min(
      finishPos - (RACE_CHECKPOINTS.length - 1 - k) * 0.015,
      Math.min(winnerTrack[k], rivalTrack[k]) - 0.012
    );
    const minAtStep = prev + 0.015;
    const jitter = (clampUnit(rng(), 0, 1) - 0.5) * 0.04;
    const target = RACE_CHECKPOINTS[k] * finishPos + jitter;
    track.push(clampUnit(target, minAtStep, Math.max(minAtStep, maxAtStep)));
  }

  track.push(finishPos);
  return track;
}

export function createDuckRacePlan(
  pool: Pool,
  rng: () => number = secureRandomUnit
): DuckRacePlan {
  const result = runDuckRace(pool, undefined, rng);
  const winner = result.selectedItems[0];
  const lanes = sampleDuckRaceLanes(pool.items, MAX_DUCK_LANES, winner.id, rng);
  const opponents = lanes.filter((lane) => lane.item.id !== winner.id);
  const rivalIndex = Math.min(
    opponents.length - 1,
    Math.floor(clampUnit(rng(), 0, 0.9999) * opponents.length)
  );
  const rival = opponents[rivalIndex];
  const challenger =
    opponents.length > 1
      ? opponents[(rivalIndex + 1) % opponents.length]
      : null;

  const winnerTrack = [0, 0.132, 0.282, 0.495, 0.622, 0.768, 0.87, 0.948, 1];
  const rivalFinish = 0.982 + clampUnit(rng(), 0, 0.999) * 0.008;
  const rivalTrack = [
    0, 0.175, 0.322, 0.455, 0.654, 0.784, 0.858, 0.939, rivalFinish,
  ];
  const challengerFinish = 0.962 + clampUnit(rng(), 0, 0.999) * 0.012;
  const challengerTrack = [
    0, 0.15, 0.342, 0.47, 0.612, 0.752, 0.842, 0.922, challengerFinish,
  ];

  const tracksByItemId: Record<string, number[]> = {
    [winner.id]: winnerTrack,
    [rival.item.id]: rivalTrack,
  };
  if (challenger) {
    tracksByItemId[challenger.item.id] = challengerTrack;
  }

  for (const lane of opponents) {
    if (lane.item.id !== rival.item.id && lane.item.id !== challenger?.item.id) {
      tracksByItemId[lane.item.id] = buildOtherDuckTrack(
        winnerTrack,
        rivalTrack,
        rng
      );
    }
  }

  const keyframes: RaceKeyframe[] = RACE_CHECKPOINTS.map((t, stepIdx) => {
    const progressByItemId: Record<string, number> = {};
    let leaderId = winner.id;
    let bestPos = -1;

    for (const lane of lanes) {
      const pos = tracksByItemId[lane.item.id][stepIdx];
      progressByItemId[lane.item.id] = pos;
      if (pos > bestPos) {
        bestPos = pos;
        leaderId = lane.item.id;
      }
    }

    return { t, progressByItemId, leaderId };
  });

  let leadChangesCount = 0;
  for (let i = 2; i < keyframes.length; i++) {
    if (keyframes[i].leaderId !== keyframes[i - 1].leaderId) {
      leadChangesCount += 1;
    }
  }

  const gapSeconds = Math.round(((1 - rivalFinish) * 4.5 + 0.01) * 100) / 100;
  const commentaryEvents = buildCommentaryTimeline(
    winner,
    rival.item,
    challenger?.item ?? null,
    gapSeconds
  );

  return {
    result,
    lanes,
    keyframes,
    commentaryEvents,
    leadChangesCount,
    runnerUpItem: rival.item,
    finishGapSeconds: gapSeconds,
    wasSampled: pool.items.length > MAX_DUCK_LANES,
  };
}

export function evaluateRaceFrame(
  plan: DuckRacePlan,
  normalizedProgress: number
): RaceFrameSnapshot {
  const clamped = clampUnit(normalizedProgress, 0, 1);
  const { keyframes, lanes, commentaryEvents } = plan;

  let upperIdx = keyframes.findIndex((frame) => frame.t >= clamped);
  if (upperIdx <= 0) {
    upperIdx = 1;
  }
  const lower = keyframes[upperIdx - 1];
  const upper = keyframes[upperIdx] ?? lower;
  const span = upper.t - lower.t;
  const localT = span > 0 ? clampUnit((clamped - lower.t) / span, 0, 1) : 1;

  const positionsByItemId: Record<string, number> = {};
  for (const lane of lanes) {
    const startPos = lower.progressByItemId[lane.item.id] ?? 0;
    const endPos = upper.progressByItemId[lane.item.id] ?? startPos;
    positionsByItemId[lane.item.id] = startPos + (endPos - startPos) * localT;
  }

  const rankings: DuckLane[] = [...lanes].sort(
    (a, b) =>
      (positionsByItemId[b.item.id] ?? 0) - (positionsByItemId[a.item.id] ?? 0)
  );
  const leaderId = rankings[0]?.item.id ?? lanes[0].item.id;

  let activeCommentary = commentaryEvents[0];
  for (const event of commentaryEvents) {
    if (clamped >= event.atProgress) {
      activeCommentary = event;
    }
  }

  return {
    positionsByItemId,
    rankings,
    leaderId,
    activeCommentary,
    isSlowMotion: clamped >= SLOW_MOTION_START_PROGRESS && clamped < 1,
  };
}
