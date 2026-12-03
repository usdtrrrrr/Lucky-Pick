"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  applyItemPatch,
  buildNewPoolItems,
  type PoolItemDraft,
  type PoolItemPatch,
} from "@/lib/lists/pool-item-mutations";
import { getRepositories } from "@/lib/repositories";
import type { Pool, PoolItem, RangePoolConfig } from "@/types";
import { useAuth } from "./useAuth";

export type { PoolItemDraft, PoolItemPatch };

export interface UsePoolsResult {
  pools: Pool[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createPool: (name: string, description?: string) => Promise<Pool | null>;
  createRangePool: (
    name: string,
    range: RangePoolConfig,
    description?: string
  ) => Promise<Pool | null>;
  updateRangePool: (
    id: string,
    range: RangePoolConfig,
    name?: string,
    description?: string
  ) => Promise<Pool | null>;
  renamePool: (id: string, name: string, description?: string) => Promise<Pool | null>;
  deletePool: (id: string) => Promise<boolean>;
  addItem: (poolId: string, label: string, weight?: number) => Promise<Pool | null>;
  addItemsBulk: (poolId: string, drafts: PoolItemDraft[]) => Promise<Pool | null>;
  updateItem: (poolId: string, itemId: string, patch: PoolItemPatch) => Promise<Pool | null>;
  removeItem: (poolId: string, itemId: string) => Promise<Pool | null>;
}

const DEFAULT_OWNER_ID = "stub-user-001";

export function usePools(): UsePoolsResult {
  const { user } = useAuth();
  const ownerId = user?.id ?? DEFAULT_OWNER_ID;
  const [pools, setPools] = useState<Pool[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const poolsRef = useRef<Pool[]>([]);

  useEffect(() => {
    poolsRef.current = pools;
  }, [pools]);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      setPools(await getRepositories().pools.findAll());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load lists.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInitialPools() {
      try {
        const loaded = await getRepositories().pools.findAll();
        if (active) {
          setPools(loaded);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load lists.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void loadInitialPools();
    return () => {
      active = false;
    };
  }, []);

  const createPool = useCallback(
    async (name: string, description?: string): Promise<Pool | null> => {
      const trimmedName = name.trim();
      if (!trimmedName) return null;
      try {
        setError(null);
        const created = await getRepositories().pools.create({
          ownerId,
          name: trimmedName,
          description: description?.trim() || undefined,
          kind: "list",
          items: [],
        });
        setPools((prev) => [...prev, created]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create list.");
        return null;
      }
    },
    [ownerId]
  );

  const createRangePool = useCallback(
    async (
      name: string,
      range: RangePoolConfig,
      description?: string
    ): Promise<Pool | null> => {
      const trimmedName = name.trim();
      if (!trimmedName) return null;
      try {
        setError(null);
        const created = await getRepositories().pools.create({
          ownerId,
          name: trimmedName,
          description: description?.trim() || undefined,
          kind: "range",
          range,
          items: [],
        });
        setPools((prev) => [...prev, created]);
        return created;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to create number range."
        );
        return null;
      }
    },
    [ownerId]
  );

  const updateRangePool = useCallback(
    async (
      id: string,
      range: RangePoolConfig,
      name?: string,
      description?: string
    ): Promise<Pool | null> => {
      try {
        setError(null);
        const updated = await getRepositories().pools.update(id, {
          kind: "range",
          range,
          ...(name?.trim() ? { name: name.trim() } : {}),
          ...(description !== undefined
            ? { description: description.trim() || undefined }
            : {}),
        });
        if (!updated) return null;
        setPools((prev) => prev.map((pool) => (pool.id === id ? updated : pool)));
        return updated;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to update number range."
        );
        return null;
      }
    },
    []
  );

  const renamePool = useCallback(
    async (id: string, name: string, description?: string): Promise<Pool | null> => {
      const trimmedName = name.trim();
      if (!trimmedName) return null;
      try {
        setError(null);
        const updated = await getRepositories().pools.update(id, {
          name: trimmedName,
          ...(description !== undefined
            ? { description: description.trim() || undefined }
            : {}),
        });
        if (!updated) return null;
        setPools((prev) => prev.map((pool) => (pool.id === id ? updated : pool)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to rename list.");
        return null;
      }
    },
    []
  );

  const deletePool = useCallback(async (id: string): Promise<boolean> => {
    try {
      setError(null);
      const deleted = await getRepositories().pools.delete(id);
      if (deleted) {
        setPools((prev) => prev.filter((pool) => pool.id !== id));
      }
      return deleted;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete list.");
      return false;
    }
  }, []);

  const persistPoolItems = useCallback(
    async (poolId: string, nextItems: PoolItem[]): Promise<Pool | null> => {
      try {
        setError(null);
        const updated = await getRepositories().pools.update(poolId, {
          items: nextItems,
        });
        if (!updated) return null;
        setPools((prev) => prev.map((pool) => (pool.id === poolId ? updated : pool)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update items.");
        return null;
      }
    },
    []
  );

  const addItemsBulk = useCallback(
    async (poolId: string, drafts: PoolItemDraft[]): Promise<Pool | null> => {
      const target = poolsRef.current.find((pool) => pool.id === poolId);
      if (!target || target.kind === "range") return null;
      const newItems = buildNewPoolItems(drafts);
      if (newItems.length === 0) return target;
      return persistPoolItems(poolId, [...target.items, ...newItems]);
    },
    [persistPoolItems]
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
    [persistPoolItems]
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
    [persistPoolItems]
  );

  return {
    pools,
    isLoading,
    error,
    refresh,
    createPool,
    createRangePool,
    updateRangePool,
    renamePool,
    deletePool,
    addItem,
    addItemsBulk,
    updateItem,
    removeItem,
  };
}
