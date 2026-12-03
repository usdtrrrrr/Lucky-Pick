import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";

export const COIN_DICE_MODE_ID = "coin-dice";
export const COIN_DICE_MIN_ITEMS = 2;
export const COIN_DICE_MAX_ITEMS = 6;

export type CoinDiceKind = "coin" | "dice";

export interface DieFaceSpec {
  faceIndex: number;
  faceName: string;
  item: PoolItem;
  baseRotateX: number;
  baseRotateY: number;
  faceTransform: string;
}

export interface CoinDicePlan {
  kind: CoinDiceKind;
  result: ModePickResult;
  winningFaceIndex: number;
  faces: DieFaceSpec[];
  targetRotateX: number;
  targetRotateY: number;
}

const DIE_FACE_GEOMETRY: ReadonlyArray<{
  faceName: string;
  baseRotateX: number;
  baseRotateY: number;
  faceTransform: string;
}> = [
  {
    faceName: "front",
    baseRotateX: 0,
    baseRotateY: 0,
    faceTransform: "rotateY(0deg) translateZ(68px)",
  },
  {
    faceName: "back",
    baseRotateX: 0,
    baseRotateY: 180,
    faceTransform: "rotateY(180deg) translateZ(68px)",
  },
  {
    faceName: "right",
    baseRotateX: 0,
    baseRotateY: -90,
    faceTransform: "rotateY(90deg) translateZ(68px)",
  },
  {
    faceName: "left",
    baseRotateX: 0,
    baseRotateY: 90,
    faceTransform: "rotateY(-90deg) translateZ(68px)",
  },
  {
    faceName: "top",
    baseRotateX: -90,
    baseRotateY: 0,
    faceTransform: "rotateX(90deg) translateZ(68px)",
  },
  {
    faceName: "bottom",
    baseRotateX: 90,
    baseRotateY: 0,
    faceTransform: "rotateX(-90deg) translateZ(68px)",
  },
];

export function getCoinDiceWeight(item: PoolItem): number {
  if (
    typeof item.weight === "number" &&
    Number.isFinite(item.weight) &&
    item.weight > 0
  ) {
    return item.weight;
  }
  return 1;
}

export function secureRandomUnit(): number {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.getRandomValues === "function"
  ) {
    const buffer = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buffer);
    return buffer[0] / 4294967296;
  }
  return Math.random();
}

export function isSupportedCoinDiceCount(count: number): boolean {
  return count >= COIN_DICE_MIN_ITEMS && count <= COIN_DICE_MAX_ITEMS;
}

export function getCoinDiceKind(count: number): CoinDiceKind {
  return count === 2 ? "coin" : "dice";
}

export function computeCoinDiceProbabilities(items: PoolItem[]): {
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
} {
  const totalWeight = items.reduce(
    (sum, item) => sum + getCoinDiceWeight(item),
    0
  );
  const roundedTotal = Math.round(totalWeight * 100) / 100;
  const probabilitiesByItemId: Record<string, number> = {};

  for (const item of items) {
    probabilitiesByItemId[item.id] =
      totalWeight > 0 ? getCoinDiceWeight(item) / totalWeight : 0;
  }

  return { totalWeight: roundedTotal, probabilitiesByItemId };
}

export function pickWeightedCoinDiceItem(
  items: PoolItem[],
  rng: () => number = secureRandomUnit
): PoolItem {
  if (items.length === 0) {
    throw new Error("Cannot draw from an empty list of items.");
  }

  const totalWeight = items.reduce(
    (sum, item) => sum + getCoinDiceWeight(item),
    0
  );
  const normalizedRoll = Math.min(Math.max(rng(), 0), 0.999999999999);
  let threshold = normalizedRoll * totalWeight;

  for (const item of items) {
    threshold -= getCoinDiceWeight(item);
    if (threshold < 0) {
      return item;
    }
  }

  return items[items.length - 1];
}

export function buildCoinDiceFaces(items: PoolItem[]): DieFaceSpec[] {
  if (items.length === 2) {
    return [
      {
        faceIndex: 0,
        faceName: "heads",
        item: items[0],
        baseRotateX: 0,
        baseRotateY: 0,
        faceTransform: "rotateY(0deg) translateZ(4px)",
      },
      {
        faceIndex: 1,
        faceName: "tails",
        item: items[1],
        baseRotateX: 0,
        baseRotateY: 180,
        faceTransform: "rotateY(180deg) translateZ(4px)",
      },
    ];
  }

  return DIE_FACE_GEOMETRY.map((geom, faceIndex) => ({
    faceIndex,
    faceName: geom.faceName,
    item: items[faceIndex % items.length],
    baseRotateX: geom.baseRotateX,
    baseRotateY: geom.baseRotateY,
    faceTransform: geom.faceTransform,
  }));
}

export function runCoinDice(
  pool: Pool,
  _options?: ModeOptions,
  rng: () => number = secureRandomUnit
): ModePickResult {
  if (!isSupportedCoinDiceCount(pool.items.length)) {
    throw new Error(
      `Coin / Dice requires 2 to 6 items in pool "${pool.name}" (found ${pool.items.length}).`
    );
  }

  const { totalWeight, probabilitiesByItemId } = computeCoinDiceProbabilities(
    pool.items
  );
  const winner = pickWeightedCoinDiceItem(pool.items, rng);

  return {
    modeId: COIN_DICE_MODE_ID,
    poolId: pool.id,
    selectedItems: [winner],
    totalWeight,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
  };
}

export function createCoinDicePlan(
  pool: Pool,
  currentRotateX = 0,
  currentRotateY = 0,
  rng: () => number = secureRandomUnit
): CoinDicePlan {
  const result = runCoinDice(pool, undefined, rng);
  const winner = result.selectedItems[0];
  const kind = getCoinDiceKind(pool.items.length);
  const faces = buildCoinDiceFaces(pool.items);
  const matchingFaces = faces.filter((f) => f.item.id === winner.id);
  const chosenFace =
    matchingFaces[
      Math.floor(Math.min(0.999999, Math.max(0, rng())) * matchingFaces.length)
    ] ?? faces[0];

  const baseTurnsX =
    kind === "coin" ? 0 : (Math.floor(currentRotateX / 360) + 3) * 360;
  const baseTurnsY = (Math.floor(currentRotateY / 360) + 3) * 360;

  return {
    kind,
    result,
    winningFaceIndex: chosenFace.faceIndex,
    faces,
    targetRotateX:
      kind === "coin" ? 0 : baseTurnsX + chosenFace.baseRotateX,
    targetRotateY: baseTurnsY + chosenFace.baseRotateY,
  };
}
