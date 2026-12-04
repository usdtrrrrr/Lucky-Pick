// modes/duck-race/duck-race-commentary.ts — Commentary milestone builder for Duck Race
import type { PoolItem } from "@/types";
import {
  SLOW_MOTION_START_PROGRESS,
  type RaceCommentaryEvent,
} from "./duck-race.logic";

export function buildCommentaryTimeline(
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
