"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ModePickResult, Pool } from "@/types";

interface UsePickStageActionsOptions {
  activePool: Pool | null;
  prefersReducedMotion: boolean;
  recordPick: (result: ModePickResult) => Promise<unknown>;
  excludePoolItems: (poolId: string, itemIds: string[]) => void;
  deleteItemsFromPool: (poolId: string, itemIds: string[]) => Promise<boolean>;
}

export function usePickStageActions({
  activePool,
  prefersReducedMotion,
  recordPick,
  excludePoolItems,
  deleteItemsFromPool,
}: UsePickStageActionsOptions) {
  const [modalResult, setModalResult] = useState<ModePickResult | null>(null);
  const [stageResetKey, setStageResetKey] = useState(0);
  const [autoRunToken, setAutoRunToken] = useState(0);
  const modalTimerRef = useRef<number | null>(null);

  const clearPendingModalTimer = useCallback(() => {
    if (modalTimerRef.current !== null) {
      window.clearTimeout(modalTimerRef.current);
      modalTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearPendingModalTimer, [clearPendingModalTimer]);

  const dismissResultModal = useCallback(() => {
    clearPendingModalTimer();
    setModalResult(null);
  }, [clearPendingModalTimer]);

  const handlePickComplete = useCallback(
    async (result: ModePickResult) => {
      await recordPick(result);
      clearPendingModalTimer();
      modalTimerRef.current = window.setTimeout(
        () => {
          modalTimerRef.current = null;
          setModalResult(result);
        },
        prefersReducedMotion ? 100 : 600
      );
    },
    [clearPendingModalTimer, prefersReducedMotion, recordPick]
  );

  const handlePickAgain = useCallback(() => {
    clearPendingModalTimer();
    setModalResult(null);
    setAutoRunToken((prev) => prev + 1);
  }, [clearPendingModalTimer]);

  const handleRemoveAndPickAgain = useCallback(
    (itemIds: string[]) => {
      if (activePool && itemIds.length > 0) {
        excludePoolItems(activePool.id, itemIds);
      }
      clearPendingModalTimer();
      setModalResult(null);
      setAutoRunToken((prev) => prev + 1);
    },
    [activePool, clearPendingModalTimer, excludePoolItems]
  );

  const handleRemoveFromList = useCallback(
    async (itemIds: string[]) => {
      if (!activePool || itemIds.length === 0) return;
      const removed = await deleteItemsFromPool(activePool.id, itemIds);
      if (removed) {
        clearPendingModalTimer();
        setModalResult(null);
        setStageResetKey((prev) => prev + 1);
      }
    },
    [activePool, clearPendingModalTimer, deleteItemsFromPool]
  );

  return {
    modalResult,
    stageResetKey,
    autoRunToken,
    dismissResultModal,
    handlePickComplete,
    handlePickAgain,
    handleRemoveAndPickAgain,
    handleRemoveFromList,
  };
}
