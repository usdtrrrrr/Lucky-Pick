import type { ModeModule } from "../mode-module.interface";
import {
  runTeamSplitter,
  TEAM_SPLITTER_MIN_ITEMS,
  TEAM_SPLITTER_MODE_ID,
} from "./team-splitter.logic";
import { TeamSplitterView } from "./TeamSplitterView";

export const teamSplitterMode: ModeModule = {
  id: TEAM_SPLITTER_MODE_ID,
  name: "Team Splitter",
  description:
    "Ignores weights and uses a crypto Fisher-Yates shuffle to deal items one by one into 2 to 8 balanced teams.",
  enabled: true,
  supportsWeights: false,
  minItems: TEAM_SPLITTER_MIN_ITEMS,
  run: runTeamSplitter,
  Component: TeamSplitterView,
};

export {
  clampTeamCount,
  createTeamSplitPlan,
  runTeamSplitter,
  shuffleItemsCrypto,
  TEAM_COLORS,
  TEAM_COUNT_MAX,
  TEAM_COUNT_MIN,
  TEAM_SPLITTER_MIN_ITEMS,
  TEAM_SPLITTER_MODE_ID,
} from "./team-splitter.logic";
export type {
  DealtCardStep,
  TeamBucket,
  TeamSplitPlan,
} from "./team-splitter.logic";
