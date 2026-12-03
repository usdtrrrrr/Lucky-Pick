import type { ModeModule } from "../mode-module.interface";
import { HOT_POTATO_MODE_ID, runHotPotato } from "./hot-potato.logic";
import { HotPotatoView } from "./HotPotatoView";

export const hotPotatoMode: ModeModule = {
  id: HOT_POTATO_MODE_ID,
  name: "Hot Potato",
  description:
    "Arranges items in a circle and passes an accelerating bomb until the fuse expires on the weighted draw target.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runHotPotato,
  Component: HotPotatoView,
};

export {
  computeHotPotatoProbabilities,
  createHotPotatoPlan,
  getHotPotatoWeight,
  HOT_POTATO_MODE_ID,
  MAX_HOT_POTATO_SEATS,
  pickWeightedHotPotatoItem,
  runHotPotato,
  sampleHotPotatoSeats,
} from "./hot-potato.logic";
export type {
  HotPotatoPassStep,
  HotPotatoPlan,
  HotPotatoSeat,
} from "./hot-potato.logic";
