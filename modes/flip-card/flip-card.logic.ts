import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";

export const FLIP_CARD_MODE_ID = "flip-card";

export interface FlipCardSlot {
  slotId: string;
  slotNumber: number;
  deckOrder: number;
  isFlipped: boolean;
  revealedItem: PoolItem | null;
}

export function getFlipCardWeight(item: PoolItem): number {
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

export function computeFlipCardProbabilities(items: PoolItem[]): {
  totalWeight: number;
  probabilitiesByItemId: Record<string, number>;
} {
  const totalWeight = items.reduce(
    (sum, item) => sum + getFlipCardWeight(item),
    0
  );
  const roundedTotal = Math.round(totalWeight * 100) / 100;
  const probabilitiesByItemId: Record<string, number> = {};

  for (const item of items) {
    probabilitiesByItemId[item.id] =
      totalWeight > 0 ? getFlipCardWeight(item) / totalWeight : 0;
  }

  return { totalWeight: roundedTotal, probabilitiesByItemId };
}

export function pickWeightedCardItem(
  items: PoolItem[],
  rng: () => number = secureRandomUnit
): PoolItem {
  if (items.length === 0) {
    throw new Error("Cannot draw from an empty list of items.");
  }

  const totalWeight = items.reduce(
    (sum, item) => sum + getFlipCardWeight(item),
    0
  );
  const normalizedRoll = Math.min(Math.max(rng(), 0), 0.999999999999);
  let threshold = normalizedRoll * totalWeight;

  for (const item of items) {
    threshold -= getFlipCardWeight(item);
    if (threshold < 0) {
      return item;
    }
  }

  return items[items.length - 1];
}

export function createShuffledCardDeck(
  items: PoolItem[],
  round = 1,
  rng?: () => number
): FlipCardSlot[] {
  const indices = items.map((_, index) => index);

  for (let i = indices.length - 1; i > 0; i -= 1) {
    const swapIndex = secureRandomInt(i + 1, rng);
    const current = indices[i];
    indices[i] = indices[swapIndex];
    indices[swapIndex] = current;
  }

  return indices.map((deckOrder, position) => ({
    slotId: `flip-r${round}-c${deckOrder}`,
    slotNumber: position + 1,
    deckOrder,
    isFlipped: false,
    revealedItem: null,
  }));
}

export function createShowcaseCardDeck(
  items: PoolItem[],
  round = 1
): FlipCardSlot[] {
  return items.map((item, position) => ({
    slotId: `flip-r${round}-c${position}`,
    slotNumber: position + 1,
    deckOrder: position,
    isFlipped: true,
    revealedItem: item,
  }));
}

export function pickRandomSlotIndex(length: number): number {
  if (length <= 1) return 0;
  return secureRandomInt(length);
}

export function createFlipRifflePlan(
  cards: FlipCardSlot[],
  items: PoolItem[],
  round: number,
  columns: number,
  reducedMotion: boolean
) {
  const nextDeck = createShuffledCardDeck(items, round);
  return {
    nextDeck,
    plan: {
      slotIds: cards.map((c) => c.slotId),
      oldOrder: cards.map((_, i) => i),
      newOrder: nextDeck.map((c) => c.deckOrder),
      cellPositions: cards.map((_, i) => ({
        x: (i % columns) * 100,
        y: Math.floor(i / columns) * 120,
        width: 90,
        height: 110,
      })),
      stageSize: { width: 800, height: 420 },
      style: "riffle" as const,
      reducedMotion,
    },
  };
}




export function assignRemainingCardItems(
  deck: FlipCardSlot[],
  items: PoolItem[],
  winnerSlotId: string,
  winnerItem: PoolItem,
  rng?: () => number
): Record<string, PoolItem> {
  const remainingPool = [...items];
  const winnerIdx = remainingPool.findIndex((item) => item.id === winnerItem.id);
  if (winnerIdx >= 0) remainingPool.splice(winnerIdx, 1);

  for (let i = remainingPool.length - 1; i > 0; i -= 1) {
    const swapIdx = secureRandomInt(i + 1, rng);
    const tmp = remainingPool[i];
    remainingPool[i] = remainingPool[swapIdx];
    remainingPool[swapIdx] = tmp;
  }

  const assigned: Record<string, PoolItem> = {};
  let cursor = 0;
  for (const slot of deck) {
    if (slot.slotId === winnerSlotId) continue;
    const item = remainingPool[cursor];
    if (item) assigned[slot.slotId] = item;
    cursor += 1;
  }
  return assigned;
}

export function runFlipCard(
  pool: Pool,
  _options?: ModeOptions,
  rng: () => number = secureRandomUnit
): ModePickResult {
  if (pool.items.length < 2) {
    throw new Error(
      `Flip Card requires at least 2 items in pool "${pool.name}".`
    );
  }

  const { totalWeight, probabilitiesByItemId } = computeFlipCardProbabilities(
    pool.items
  );
  const winner = pickWeightedCardItem(pool.items, rng);

  return {
    modeId: FLIP_CARD_MODE_ID,
    poolId: pool.id,
    selectedItems: [winner],
    totalWeight,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
  };
}
