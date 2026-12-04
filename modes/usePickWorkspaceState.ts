"use client";

import {
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { usePickHistory, usePools } from "@/hooks";
import {
  addPoolExclusions,
  clearPoolExclusions,
  EMPTY_SESSION_EXCLUSIONS,
  filterPoolExclusions,
  readSessionExclusionsSnapshot,
  subscribeSessionExclusions,
} from "@/lib/lists/session-exclusions";
import { getRepositories } from "@/lib/repositories";
import type { ModeId, ModePickResult, PickRecord, Pool } from "@/types";
import type { ModeModule } from "./mode-module.interface";
import { listEnabledModes } from "./registry";

export interface UsePickWorkspaceStateResult {
  pools: Pool[];
  poolsLoading: boolean;
  enabledModes: ModeModule[];
  rawActivePool: Pool | null;
  activePool: Pool | null;
  excludedCount: number;
  activeMode: ModeModule | null;
  records: PickRecord[];
  historyLoading: boolean;
  isRecording: boolean;
  combinedError: string | null;
  minItemsRequired: number;
  hasEnoughItems: boolean;
  selectPool: (poolId: string) => void;
  selectMode: (modeId: ModeId) => void;
  recordPick: (result: ModePickResult) => Promise<PickRecord | null>;
  clearHistory: () => Promise<number>;
  excludePoolItems: (poolId: string, itemIds: readonly string[]) => void;
  restorePoolExclusions: (poolId: string) => void;
  deleteItemsFromPool: (
    poolId: string,
    itemIds: readonly string[]
  ) => Promise<boolean>;
}

export function usePickWorkspaceState(
  modes?: ModeModule[]
): UsePickWorkspaceStateResult {
  const {
    pools: rawPools,
    isLoading: poolsLoading,
    error: poolsError,
    refresh: refreshPools,
  } = usePools();
  const [mutationError, setMutationError] = useState<string | null>(null);
  const exclusionsByPool = useSyncExternalStore(
    subscribeSessionExclusions,
    readSessionExclusionsSnapshot,
    () => EMPTY_SESSION_EXCLUSIONS
  );

  const enabledModes = useMemo(
    () => (modes && modes.length > 0 ? modes : listEnabledModes()),
    [modes]
  );

  const [selectedPoolId, setSelectedPoolId] = useState<string | null>(null);
  const [selectedModeId, setSelectedModeId] = useState<ModeId>(() => {
    if (typeof window !== "undefined") {
      try {
        const queryMode = new URLSearchParams(window.location.search).get("mode") as ModeId | null;
        if (queryMode && enabledModes.some((m) => m.id === queryMode)) {
          return queryMode;
        }
      } catch {
        // Ignore URL read error
      }
    }
    return enabledModes[0]?.id ?? "weighted-draw";
  });

  const rawActivePool = useMemo(() => {
    if (rawPools.length === 0) return null;
    if (selectedPoolId) {
      const match = rawPools.find((pool) => pool.id === selectedPoolId);
      if (match) return match;
    }
    return rawPools[0];
  }, [rawPools, selectedPoolId]);

  const pools = useMemo(
    () =>
      rawPools.map((pool) =>
        filterPoolExclusions(pool, exclusionsByPool[pool.id] ?? [])
      ),
    [exclusionsByPool, rawPools]
  );

  const activePool = useMemo(() => {
    if (!rawActivePool) return null;
    return filterPoolExclusions(
      rawActivePool,
      exclusionsByPool[rawActivePool.id] ?? []
    );
  }, [exclusionsByPool, rawActivePool]);

  const excludedCount = useMemo(() => {
    if (!rawActivePool || !activePool) return 0;
    return Math.max(0, rawActivePool.items.length - activePool.items.length);
  }, [activePool, rawActivePool]);

  const activeMode = useMemo(() => {
    return (
      enabledModes.find((mode) => mode.id === selectedModeId) ??
      enabledModes[0] ??
      null
    );
  }, [enabledModes, selectedModeId]);

  const {
    records,
    isLoading: historyLoading,
    isRecording,
    error: historyError,
    recordPick,
    clearHistory,
  } = usePickHistory(activePool?.id ?? null);

  const excludePoolItems = useCallback(
    (poolId: string, itemIds: readonly string[]) => {
      addPoolExclusions(poolId, itemIds);
    },
    []
  );

  const restorePoolExclusions = useCallback((poolId: string) => {
    clearPoolExclusions(poolId);
  }, []);

  const deleteItemsFromPool = useCallback(
    async (poolId: string, itemIds: readonly string[]): Promise<boolean> => {
      const target = rawPools.find((pool) => pool.id === poolId);
      if (!target || target.kind === "range" || itemIds.length === 0) {
        return false;
      }
      const removeSet = new Set(itemIds);
      const remaining = target.items.filter((item) => !removeSet.has(item.id));
      try {
        setMutationError(null);
        await getRepositories().pools.update(poolId, { items: remaining });
        await refreshPools();
        return true;
      } catch (err) {
        setMutationError(
          err instanceof Error ? err.message : "Failed to remove item from list."
        );
        return false;
      }
    },
    [rawPools, refreshPools]
  );

  const combinedError = mutationError ?? poolsError ?? historyError;
  const minItemsRequired = activeMode?.minItems ?? 1;
  const hasEnoughItems =
    activePool !== null && activePool.items.length >= minItemsRequired;

  return {
    pools,
    poolsLoading,
    enabledModes,
    rawActivePool,
    activePool,
    excludedCount,
    activeMode,
    records,
    historyLoading,
    isRecording,
    combinedError,
    minItemsRequired,
    hasEnoughItems,
    selectPool: setSelectedPoolId,
    selectMode: setSelectedModeId,
    recordPick,
    clearHistory,
    excludePoolItems,
    restorePoolExclusions,
    deleteItemsFromPool,
  };
}
