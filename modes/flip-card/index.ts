import type { ModeModule } from "../mode-module.interface";
import { FLIP_CARD_MODE_ID, runFlipCard } from "./flip-card.logic";
import { FlipCardView } from "./FlipCardView";

export const flipCardMode: ModeModule = {
  id: FLIP_CARD_MODE_ID,
  name: "Flip Card",
  description:
    "Deals one shuffled face-down card per item; tap a card to reveal a weighted draw.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runFlipCard,
  Component: FlipCardView,
};

export {
  computeFlipCardProbabilities,
  createShuffledCardDeck,
  FLIP_CARD_MODE_ID,
  getFlipCardWeight,
  pickWeightedCardItem,
  runFlipCard,
} from "./flip-card.logic";
export type { FlipCardSlot } from "./flip-card.logic";
