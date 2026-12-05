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
  const pendingModalResultRef = useRef<ModePickResult | null>(null);
  const flushNextModalRef = useRef(false);

  const clearPendingModalTimer = useCallback(() => {
    if (modalTimerRef.current !== null) {
      window.clearTimeout(modalTimerRef.current);
      modalTimerRef.current = null;
    }
    pendingModalResultRef.current = null;
  }, []);

  useEffect(() => clearPendingModalTimer, [clearPendingModalTimer]);

  const dismissResultModal = useCallback(() => {
    flushNextModalRef.current = false;
    clearPendingModalTimer();
    setModalResult(null);
  }, [clearPendingModalTimer]);

  const flushPendingModal = useCallback(() => {
    const pending = pendingModalResultRef.current;
    if (!pending) {
      flushNextModalRef.current = true;
      return;
    }
    clearPendingModalTimer();
    setModalResult(pending);
  }, [clearPendingModalTimer]);

  const handlePickComplete = useCallback(
    async (result: ModePickResult) => {
      flushNextModalRef.current = false;
      await recordPick(result);
      clearPendingModalTimer();
      const baseDelayMs = prefersReducedMotion ? 100 : 600;
      const delayMs = flushNextModalRef.current
        ? 0
        : typeof result.presentationDelayMs === "number" &&
            Number.isFinite(result.presentationDelayMs)
          ? Math.max(0, result.presentationDelayMs)
          : baseDelayMs;

      if (delayMs === 0) {
        flushNextModalRef.current = false;
        setModalResult(result);
        return;
      }

      pendingModalResultRef.current = result;
      modalTimerRef.current = window.setTimeout(() => {
        modalTimerRef.current = null;
        pendingModalResultRef.current = null;
        setModalResult(result);
      }, delayMs);
    },
    [clearPendingModalTimer, prefersReducedMotion, recordPick]
  );

  const handlePickAgain = useCallback(() => {
    flushNextModalRef.current = false;
    clearPendingModalTimer();
    setModalResult(null);
    setAutoRunToken((prev) => prev + 1);
  }, [clearPendingModalTimer]);

  const handleRemoveAndPickAgain = useCallback(
    (itemIds: string[]) => {
      if (activePool && itemIds.length > 0) {
        excludePoolItems(activePool.id, itemIds);
      }
      flushNextModalRef.current = false;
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
        flushNextModalRef.current = false;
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
    flushPendingModal,
    handlePickComplete,
    handlePickAgain,
    handleRemoveAndPickAgain,
    handleRemoveFromList,
  };
}
