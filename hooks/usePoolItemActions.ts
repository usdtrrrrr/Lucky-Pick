"use client";

import { useCallback, type MutableRefObject } from "react";
import {
  applyItemPatch,
  buildNewPoolItems,
  type PoolItemDraft,
  type PoolItemPatch,
} from "@/lib/lists/pool-item-mutations";
import type { Pool, PoolItem } from "@/types";

export function usePoolItemActions(
  poolsRef: MutableRefObject<Pool[]>,
  persistPoolItems: (poolId: string, nextItems: PoolItem[]) => Promise<Pool | null>
) {
  const addItemsBulk = useCallback(
    async (poolId: string, drafts: PoolItemDraft[]): Promise<Pool | null> => {
      const target = poolsRef.current.find((pool) => pool.id === poolId);
      if (!target || target.kind === "range") return null;
      const newItems = buildNewPoolItems(drafts);
      if (newItems.length === 0) return target;
      return persistPoolItems(poolId, [...target.items, ...newItems]);
    },
    [persistPoolItems, poolsRef]
  );

  const addItem = useCallback(
    async (poolId: string, label: string, weight?: number): Promise<Pool | null> =>
      addItemsBulk(poolId, [{ label, weight }]),
    [addItemsBulk]
  );

  const updateItem = useCallback(
    async (poolId: string, itemId: string, patch: PoolItemPatch): Promise<Pool | null> => {
      const target = poolsRef.current.find((pool) => pool.id === poolId);
      if (!target || target.kind === "range") return null;
      return persistPoolItems(poolId, applyItemPatch(target.items, itemId, patch));
    },
    [persistPoolItems, poolsRef]
  );

  const removeItem = useCallback(
    async (poolId: string, itemId: string): Promise<Pool | null> => {
      const target = poolsRef.current.find((pool) => pool.id === poolId);
      if (!target || target.kind === "range") return null;
      return persistPoolItems(
        poolId,
        target.items.filter((item) => item.id !== itemId)
      );
    },
    [persistPoolItems, poolsRef]
  );

  return { addItemsBulk, addItem, updateItem, removeItem };
}
