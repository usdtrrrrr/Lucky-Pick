import type { ModeModule } from "../mode-module.interface";
import { GIFT_BOX_MODE_ID, runGiftBox } from "./gift-box.logic";
import { GiftBoxView } from "./GiftBoxView";

export const giftBoxMode: ModeModule = {
  id: GIFT_BOX_MODE_ID,
  name: "Gift Box",
  description:
    "Presents sealed gift boxes with weight-derived rarity tiers; tap a box to unbox a weighted prize.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runGiftBox,
  Component: GiftBoxView,
};

export {
  computeGiftBoxProbabilities,
  createSealedGiftBoxes,
  getGiftBoxWeight,
  getRarityTierFromShare,
  GIFT_BOX_MODE_ID,
  pickWeightedGiftItem,
  runGiftBox,
} from "./gift-box.logic";
export type { GiftBoxRarityTier, GiftBoxSlot } from "./gift-box.logic";
