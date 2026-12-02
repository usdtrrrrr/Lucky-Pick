"use client";

import { useMemo, useState } from "react";
import { usePickHistory, usePools } from "@/hooks";
import type { ModeId, ModePickResult, PickRecord, Pool } from "@/types";
import type { ModeModule } from "./mode-module.interface";
import { listEnabledModes } from "./registry";

export interface UsePickWorkspaceStateResult {
  pools: Pool[];
  poolsLoading: boolean;
  enabledModes: ModeModule[];
  activePool: Pool | null;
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
}

export function usePickWorkspaceState(
  modes?: ModeModule[]
): UsePickWorkspaceStateResult {
  const { pools, isLoading: poolsLoading, error: poolsError } = usePools();
  const enabledModes = useMemo(
    () => (modes && modes.length > 0 ? modes : listEnabledModes()),
    [modes]
  );

  const [selectedPoolId, setSelectedPoolId] = useState<string | null>(null);
  const [selectedModeId, setSelectedModeId] = useState<ModeId>(
    enabledModes[0]?.id ?? "weighted-draw"
  );

  const activePool = useMemo(() => {
    if (pools.length === 0) {
      return null;
    }
    if (selectedPoolId) {
      const match = pools.find((pool) => pool.id === selectedPoolId);
      if (match) {
        return match;
      }
    }
    return pools[0];
  }, [pools, selectedPoolId]);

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

  const combinedError = poolsError ?? historyError;
  const minItemsRequired = activeMode?.minItems ?? 1;
  const hasEnoughItems =
    activePool !== null && activePool.items.length >= minItemsRequired;

  return {
    pools,
    poolsLoading,
    enabledModes,
    activePool,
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
  };
}
