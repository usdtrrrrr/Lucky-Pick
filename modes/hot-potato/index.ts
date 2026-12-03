// modes/hot-potato/index.ts — Public registration and exports for Hot Potato mode
import type { ModeModule } from "../mode-module.interface";
import { HOT_POTATO_MODE_ID, runHotPotato } from "./hot-potato.logic";
import { HotPotatoView } from "./HotPotatoView";

export const hotPotatoMode: ModeModule = {
  id: HOT_POTATO_MODE_ID,
  name: "Hot Potato",
  description:
    "Seats every item on concentric rings and passes an accelerating bomb until the fuse expires on the weighted draw target.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runHotPotato,
  Component: HotPotatoView,
};

export {
  buildHotPotatoSeats,
  computeHotPotatoProbabilities,
  createHotPotatoPlan,
  getHotPotatoWeight,
  HOT_POTATO_MODE_ID,
  pickWeightedHotPotatoItem,
  runHotPotato,
} from "./hot-potato.logic";
export type {
  HotPotatoPassStep,
  HotPotatoPlan,
  HotPotatoSeat,
} from "./hot-potato.logic";
export { computeHotPotatoRingLayout } from "./hot-potato-layout";
export type {
  HotPotatoRingLayout,
  HotPotatoSeatPlacement,
} from "./hot-potato-layout";
