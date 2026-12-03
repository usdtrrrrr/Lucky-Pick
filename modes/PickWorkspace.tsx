"use client";

import { AlertCircle } from "lucide-react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PickResultModal } from "@/components";
import { getDensityTier } from "@/lib/pick/density";
import type { ModePickResult } from "@/types";
import type { ModeModule } from "./mode-module.interface";
import { PickHistoryDrawer } from "./PickHistoryDrawer";
import {
  InsufficientItemsStageState,
  NoPoolsStageState,
  PickWorkspaceHeader,
  PickWorkspaceSkeleton,
  PresentModeToolbar,
} from "./PickStageStates";
import { PickTopBar } from "./PickTopBar";
import { usePickWorkspaceState } from "./usePickWorkspaceState";
import { usePresentMode } from "./usePresentMode";

interface PickWorkspaceProps {
  modes?: ModeModule[];
}

export function PickWorkspace({ modes }: PickWorkspaceProps) {
  const {
    pools,
    poolsLoading,
    enabledModes,
    activePool,
    excludedCount,
    activeMode,
    records,
    historyLoading,
    isRecording,
    combinedError,
    minItemsRequired,
    hasEnoughItems,
    selectPool,
    selectMode,
    recordPick,
    clearHistory,
    excludePoolItems,
    restorePoolExclusions,
    deleteItemsFromPool,
  } = usePickWorkspaceState(modes);

  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [modalResult, setModalResult] = useState<ModePickResult | null>(null);
  const [stageResetKey, setStageResetKey] = useState(0);
  const [autoRunToken, setAutoRunToken] = useState(0);
  const modalTimerRef = useRef<number | null>(null);
  const { stageRef, isPresenting, enterPresent, exitPresent } =
    usePresentMode();
  const ActiveModeComponent = activeMode?.Component ?? null;
  const canPresent = Boolean(activePool && hasEnoughItems && ActiveModeComponent);
  const densityTier = getDensityTier(activePool?.items.length ?? 0);

  const clearPendingModalTimer = useCallback(() => {
    if (modalTimerRef.current !== null) {
      window.clearTimeout(modalTimerRef.current);
      modalTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearPendingModalTimer, [clearPendingModalTimer]);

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

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden">
        <PickWorkspaceHeader
          poolsCount={pools.length}
          modesCount={enabledModes.length}
          densityTier={activePool ? densityTier : undefined}
        />

        {combinedError ? (
          <div
            role="alert"
            className="flex shrink-0 items-center gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{combinedError}</span>
          </div>
        ) : null}

        {poolsLoading ? (
          <PickWorkspaceSkeleton />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            {!isPresenting ? (
              <PickTopBar
                pools={pools}
                activePool={activePool}
                excludedCount={excludedCount}
                enabledModes={enabledModes}
                activeMode={activeMode}
                recordsCount={records.length}
                isHistoryOpen={isHistoryOpen}
                canPresent={canPresent}
                onSelectPool={(poolId) => {
                  clearPendingModalTimer();
                  setModalResult(null);
                  selectPool(poolId);
                }}
                onSelectMode={(modeId) => {
                  clearPendingModalTimer();
                  setModalResult(null);
                  selectMode(modeId);
                }}
                onRestoreExcluded={() => {
                  if (activePool) restorePoolExclusions(activePool.id);
                }}
                onToggleHistory={() => setIsHistoryOpen((prev) => !prev)}
                onEnterPresent={() => {
                  setIsHistoryOpen(false);
                  void enterPresent();
                }}
              />
            ) : null}

            <div
              ref={stageRef}
              className={
                isPresenting
                  ? "fixed inset-0 z-50 flex flex-col overflow-y-auto bg-zinc-50 p-4 sm:p-8 dark:bg-zinc-950"
                  : "flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-white dark:bg-zinc-900"
              }
            >
              {isPresenting ? (
                <PresentModeToolbar onExit={() => void exitPresent()} />
              ) : null}

              {!activePool ? (
                <NoPoolsStageState />
              ) : !hasEnoughItems ? (
                <InsufficientItemsStageState
                  poolName={activePool.name}
                  modeName={activeMode?.name ?? "This mode"}
                  minItemsRequired={minItemsRequired}
                />
              ) : ActiveModeComponent && activeMode ? (
                <motion.div
                  key={`${activeMode.id}:${activePool.id}:${stageResetKey}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className={
                    isPresenting
                      ? "mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white text-base sm:text-lg [&_.text-2xl]:sm:text-4xl [&_.text-lg]:sm:text-2xl dark:border-zinc-800 dark:bg-zinc-900"
                      : "flex min-h-0 flex-1 flex-col"
                  }
                >
                  <ActiveModeComponent
                    pool={activePool}
                    isRecording={isRecording}
                    densityTier={densityTier}
                    autoRunToken={autoRunToken}
                    onPickComplete={handlePickComplete}
                  />
                </motion.div>
              ) : null}

              <PickResultModal
                isOpen={modalResult !== null}
                result={modalResult}
                pool={activePool}
                onClose={() => setModalResult(null)}
                onPickAgain={handlePickAgain}
                onRemoveAndPickAgain={handleRemoveAndPickAgain}
                onRemoveFromList={handleRemoveFromList}
              />
            </div>
          </div>
        )}

        {!isPresenting ? (
          <PickHistoryDrawer
            isOpen={isHistoryOpen}
            pool={activePool}
            records={records}
            isLoading={historyLoading}
            onClose={() => setIsHistoryOpen(false)}
            onClearHistory={clearHistory}
          />
        ) : null}
      </div>
    </MotionConfig>
  );
}
