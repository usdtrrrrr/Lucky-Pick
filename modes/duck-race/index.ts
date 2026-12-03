// modes/duck-race/index.ts — Duck Race mode module definition and public exports
import type { ModeModule } from "../mode-module.interface";
import { DUCK_RACE_MODE_ID, runDuckRace } from "./duck-race.logic";
import { DuckRaceView } from "./DuckRaceView";

export const duckRaceMode: ModeModule = {
  id: DUCK_RACE_MODE_ID,
  name: "Duck Race",
  description:
    "Draws a weighted winner first, then races every item with overtakes, slow-motion stretch, live commentary, and photo finish.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runDuckRace,
  Component: DuckRaceView,
};

export {
  buildDuckRaceLanes,
  computeDenseDuckLaneLayout,
  computeDuckRaceProbabilities,
  DUCK_COLORS,
  DUCK_RACE_MODE_ID,
  getDuckItemWeight,
  pickWeightedDuckItem,
  RACE_CHECKPOINTS,
  runDuckRace,
  SLOW_MOTION_START_PROGRESS,
} from "./duck-race.logic";
export type {
  DenseDuckLaneLayout,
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
