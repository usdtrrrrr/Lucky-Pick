import type { ModeModule } from "../mode-module.interface";
import { DUCK_RACE_MODE_ID, runDuckRace } from "./duck-race.logic";
import { DuckRaceView } from "./DuckRaceView";

export const duckRaceMode: ModeModule = {
  id: DUCK_RACE_MODE_ID,
  name: "Duck Race",
  description:
    "Draws a weighted winner first, then runs a 12-lane scripted race with overtakes, slow-motion stretch, commentary, and photo finish.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runDuckRace,
  Component: DuckRaceView,
};

export {
  computeDuckRaceProbabilities,
  DUCK_COLORS,
  DUCK_RACE_MODE_ID,
  getDuckItemWeight,
  MAX_DUCK_LANES,
  pickWeightedDuckItem,
  RACE_CHECKPOINTS,
  runDuckRace,
  sampleDuckRaceLanes,
  SLOW_MOTION_START_PROGRESS,
} from "./duck-race.logic";
export type {
  DuckLane,
  DuckRacePlan,
  RaceCommentaryEvent,
  RaceFrameSnapshot,
  RaceKeyframe,
} from "./duck-race.logic";
export {
  createDuckRacePlan,
  evaluateRaceFrame,
  mapElapsedToRaceProgress,
} from "./duck-race-script";
