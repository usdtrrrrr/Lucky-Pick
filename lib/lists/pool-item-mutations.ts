import type { PoolItem } from "@/types";

export interface PoolItemDraft {
  label: string;
  weight?: number;
}

export interface PoolItemPatch {
  label?: string;
  weight?: number;
}

function createItemId(): string {
  const randomPart = Math.random().toString(36).slice(2, 9);
  return `item_${Date.now().toString(36)}_${randomPart}`;
}

export function normalizeOptionalWeight(weight?: number): number | undefined {
  if (typeof weight !== "number" || !Number.isFinite(weight) || weight <= 0) {
    return undefined;
  }
  return Math.round(weight * 100) / 100;
}

export function buildNewPoolItems(drafts: PoolItemDraft[]): PoolItem[] {
  const created: PoolItem[] = [];

  for (const draft of drafts) {
    const label = draft.label.trim();
    if (!label) {
      continue;
    }

    const weight = normalizeOptionalWeight(draft.weight);
    created.push({
      id: createItemId(),
      label,
      ...(weight !== undefined ? { weight } : {}),
    });
  }

  return created;
}

export function applyItemPatch(
  items: PoolItem[],
  itemId: string,
  patch: PoolItemPatch
): PoolItem[] {
  return items.map((item) => {
    if (item.id !== itemId) {
      return item;
    }

    const nextLabel =
      patch.label !== undefined ? patch.label.trim() : item.label;
    if (!nextLabel) {
      return item;
    }

    const hasWeightKey = Object.prototype.hasOwnProperty.call(patch, "weight");
    const nextWeight = hasWeightKey
      ? normalizeOptionalWeight(patch.weight)
      : item.weight;

    return {
      id: item.id,
      label: nextLabel,
      ...(nextWeight !== undefined ? { weight: nextWeight } : {}),
      ...(item.metadata ? { metadata: item.metadata } : {}),
    };
  });
}
