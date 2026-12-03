"use client";

import { useCallback, useEffect, useState } from "react";
import { getRepositories } from "@/lib/repositories";
import type { ModePickResult, PickRecord } from "@/types";
import { useAuth } from "./useAuth";

export interface UsePickHistoryResult {
  records: PickRecord[];
  isLoading: boolean;
  isRecording: boolean;
  error: string | null;
  recordPick: (result: ModePickResult) => Promise<PickRecord | null>;
  clearHistory: () => Promise<number>;
  refresh: () => Promise<void>;
}

const DEFAULT_USER_ID = "stub-user-001";

function sortNewestFirst(items: PickRecord[]): PickRecord[] {
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function usePickHistory(poolId: string | null): UsePickHistoryResult {
  const { user } = useAuth();
  const pickedByUserId = user?.id ?? DEFAULT_USER_ID;

  const [records, setRecords] = useState<PickRecord[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(poolId));
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!poolId) {
      setRecords([]);
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const loaded = await getRepositories().pickHistory.findByPoolId(poolId);
      setRecords(sortNewestFirst(loaded));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load pick history."
      );
    } finally {
      setIsLoading(false);
    }
  }, [poolId]);

  useEffect(() => {
    let active = true;

    async function loadForPool() {
      if (!poolId) {
        if (active) {
          setRecords([]);
          setIsLoading(false);
          setError(null);
        }
        return;
      }

      try {
        const loaded = await getRepositories().pickHistory.findByPoolId(poolId);
        if (active) {
          setRecords(sortNewestFirst(loaded));
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load pick history."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadForPool();
    return () => {
      active = false;
    };
  }, [poolId]);

  const recordPick = useCallback(
    async (result: ModePickResult): Promise<PickRecord | null> => {
      setIsRecording(true);
      try {
        setError(null);
        const created = await getRepositories().pickHistory.create({
          poolId: result.poolId,
          modeId: result.modeId,
          selectedItemIds: result.selectedItems.map((item) => item.id),
          selectedItemLabels: result.selectedItems.map((item) => item.label),
          pickedByUserId,
          metadata: {
            totalWeight: result.totalWeight,
            drawCount: result.selectedItems.length,
            ...(result.metadata ?? {}),
          },
        });

        if (poolId === result.poolId) {
          setRecords((prev) => sortNewestFirst([created, ...prev]));
        }
        return created;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to record pick result."
        );
        return null;
      } finally {
        setIsRecording(false);
      }
    },
    [pickedByUserId, poolId]
  );

  const clearHistory = useCallback(async (): Promise<number> => {
    if (!poolId) {
      return 0;
    }

    try {
      setError(null);
      const removed = await getRepositories().pickHistory.clearByPoolId(poolId);
      setRecords([]);
      return removed;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to clear pick history."
      );
      return 0;
    }
  }, [poolId]);

  return {
    records,
    isLoading,
    isRecording,
    error,
    recordPick,
    clearHistory,
    refresh,
  };
}
