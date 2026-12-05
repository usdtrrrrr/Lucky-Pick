import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";

export const GIFT_BOX_MODE_ID = "gift-box";

export type GiftBoxRarityTier = "Legendary" | "Epic" | "Rare" | "Common";

export interface GiftBoxSlot {
  slotId: string;
  boxNumber: number;
  deckOrder: number;
  state: "sealed" | "shaking" | "pre-pop" | "opening" | "rising" | "opened";
  revealedItem: PoolItem | null;
}

export function getGiftBoxWeight(item: PoolItem): number {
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

export function secureRandomInt(
  maxExclusive: number,
  rng?: () => number
): number {
  if (maxExclusive <= 1) {
    return 0;
  }

  if (
    !rng &&
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.getRandomValues === "function"
  ) {
    const maxUint32 = 4294967296;
    const limit = maxUint32 - (maxUint32 % maxExclusive);
    const buffer = new Uint32Array(1);
    let value = 0;
    do {
      globalThis.crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return value % maxExclusive;
  }

  const unit = Math.min(Math.max((rng ?? secureRandomUnit)(), 0), 0.999999999999);
  return Math.floor(unit * maxExclusive);
}

export function getRarityTierFromShare(share: number): GiftBoxRarityTier {
  if (share <= 0.08) {
    return "Legendary";
  }
  if (share <= 0.18) {
    return "Epic";
  }
  if (share <= 0.35) {
    return "Rare";
  }
  return "Common";
}

export function computeGiftBoxProbabilities(items: PoolItem[]): {
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
  tiersByItemId: Record<string, GiftBoxRarityTier>;
} {
  const totalWeight = items.reduce(
    (sum, item) => sum + getGiftBoxWeight(item),
    0
  );
  const roundedTotal = Math.round(totalWeight * 100) / 100;
  const probabilitiesByItemId: Record<string, number> = {};
  const tiersByItemId: Record<string, GiftBoxRarityTier> = {};

  for (const item of items) {
    const share = totalWeight > 0 ? getGiftBoxWeight(item) / totalWeight : 0;
    probabilitiesByItemId[item.id] = share;
    tiersByItemId[item.id] = getRarityTierFromShare(share);
  }

  return { totalWeight: roundedTotal, probabilitiesByItemId, tiersByItemId };
}

export function pickWeightedGiftItem(
  items: PoolItem[],
  rng: () => number = secureRandomUnit
): PoolItem {
  if (items.length === 0) {
    throw new Error("Cannot draw from an empty list of items.");
  }

  const totalWeight = items.reduce(
    (sum, item) => sum + getGiftBoxWeight(item),
    0
  );
  const normalizedRoll = Math.min(Math.max(rng(), 0), 0.999999999999);
  let threshold = normalizedRoll * totalWeight;

  for (const item of items) {
    threshold -= getGiftBoxWeight(item);
    if (threshold < 0) {
      return item;
    }
  }

  return items[items.length - 1];
}

export function createSealedGiftBoxes(
  items: PoolItem[],
  round = 1,
  rng?: () => number
): GiftBoxSlot[] {
  const indices = items.map((_, index) => index);

  for (let i = indices.length - 1; i > 0; i -= 1) {
    const swapIndex = secureRandomInt(i + 1, rng);
    const current = indices[i];
    indices[i] = indices[swapIndex];
    indices[swapIndex] = current;
  }

  return indices.map((deckOrder, position) => ({
    slotId: `gift-r${round}-b${deckOrder}`,
    boxNumber: position + 1,
    deckOrder,
    state: "sealed",
    revealedItem: null,
  }));
}

export function runGiftBox(
  pool: Pool,
  _options?: ModeOptions,
  rng: () => number = secureRandomUnit
): ModePickResult {
  if (pool.items.length < 2) {
    throw new Error(
      `Gift Box requires at least 2 items in pool "${pool.name}".`
    );
  }

  const { totalWeight, probabilitiesByItemId, tiersByItemId } =
    computeGiftBoxProbabilities(pool.items);
  const winner = pickWeightedGiftItem(pool.items, rng);

  return {
    modeId: GIFT_BOX_MODE_ID,
    poolId: pool.id,
    selectedItems: [winner],
    totalWeight,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
    metadata: {
      rarityTier: tiersByItemId[winner.id],
    },
  };
}
