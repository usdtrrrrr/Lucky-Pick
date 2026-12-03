import type { ModeModule } from "../mode-module.interface";
import { COIN_DICE_MODE_ID, runCoinDice } from "./coin-dice.logic";
import { CoinDiceView } from "./CoinDiceView";

export const coinDiceMode: ModeModule = {
  id: COIN_DICE_MODE_ID,
  name: "Coin / Dice",
  description:
    "Flips a 3D coin for 2 items or rolls a 3D die for 3 to 6 items, settling on the weighted draw face.",
  enabled: true,
  supportsWeights: true,
  minItems: 2,
  run: runCoinDice,
  Component: CoinDiceView,
};

export {
  buildCoinDiceFaces,
  COIN_DICE_MAX_ITEMS,
  COIN_DICE_MIN_ITEMS,
  COIN_DICE_MODE_ID,
  computeCoinDiceProbabilities,
  createCoinDicePlan,
  getCoinDiceKind,
  getCoinDiceWeight,
  isSupportedCoinDiceCount,
  pickWeightedCoinDiceItem,
  runCoinDice,
} from "./coin-dice.logic";
export type {
  CoinDiceKind,
  CoinDicePlan,
  DieFaceSpec,
} from "./coin-dice.logic";
