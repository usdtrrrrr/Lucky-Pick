"use client";

import { AlertCircle } from "lucide-react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  PickResultModal,
  PoolDrawerPortalContext,
  TopBarActionPortalContext,
} from "@/components";
import { getDensityTier } from "@/lib/pick/density";
import type { ModeModule } from "./mode-module.interface";
import { PickHistoryBar } from "./PickHistoryBar";
import { PickPoolDrawer } from "./PickPoolDrawer";
import {
  InsufficientItemsStageState,
  NoPoolsStageState,
  PickWorkspaceSkeleton,
  PresentModeToolbar,
} from "./PickStageStates";
import { PickTopBar } from "./PickTopBar";
import { usePickStageActions } from "./usePickStageActions";
import { usePickWorkspaceState } from "./usePickWorkspaceState";
import { usePresentMode } from "./usePresentMode";

interface PickWorkspaceProps {
  modes?: ModeModule[];
}

export function PickWorkspace({ modes }: PickWorkspaceProps) {
  const state = usePickWorkspaceState(modes);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isPoolDrawerOpen, setIsPoolDrawerOpen] = useState(false);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [poolDrawerBody, setPoolDrawerBody] = useState<HTMLDivElement | null>(null);
  const [actionSlotEl, setActionSlotEl] = useState<HTMLDivElement | null>(null);
  const primaryActionRef = useRef<(() => void) | null>(null);
  const { stageRef, isPresenting, enterPresent, exitPresent } = usePresentMode();

  const registerPrimaryAction = useCallback((handler: (() => void) | null) => {
    primaryActionRef.current = handler;
  }, []);

  const {
    modalResult,
    stageResetKey,
    autoRunToken,
    dismissResultModal,
    handlePickComplete,
    handlePickAgain,
    handleRemoveAndPickAgain,
    handleRemoveFromList,
  } = usePickStageActions({
    activePool: state.activePool,
    prefersReducedMotion,
    recordPick: state.recordPick,
    excludePoolItems: state.excludePoolItems,
    deleteItemsFromPool: state.deleteItemsFromPool,
  });

  const handleCloseModal = useCallback(() => {
    dismissResultModal();
  }, [dismissResultModal]);

  const ActiveModeComponent = state.activeMode?.Component ?? null;
  const canPresent = Boolean(state.activePool && state.hasEnoughItems && ActiveModeComponent);
  const densityTier = getDensityTier(state.activePool?.items.length ?? 0);

  const portalContextValue = useMemo(
    () => ({
      container: isPoolDrawerOpen && !isPresenting ? poolDrawerBody : null,
    }),
    [isPoolDrawerOpen, isPresenting, poolDrawerBody]
  );

  const actionPortalContextValue = useMemo(
    () => ({
      container: actionSlotEl,
      registerPrimaryAction,
    }),
    [actionSlotEl, registerPrimaryAction]
  );

  return (
    <MotionConfig reducedMotion="user">
      <TopBarActionPortalContext.Provider value={actionPortalContextValue}>
        <PoolDrawerPortalContext.Provider value={portalContextValue}>
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
            {state.combinedError ? (
              <div
                role="alert"
                className="flex shrink-0 items-center gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{state.combinedError}</span>
              </div>
            ) : null}

            {state.poolsLoading ? (
              <PickWorkspaceSkeleton />
            ) : (
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                {!isPresenting ? (
                  <PickTopBar
                    pools={state.pools}
                    activePool={state.activePool}
                    excludedCount={state.excludedCount}
                    enabledModes={state.enabledModes}
                    activeMode={state.activeMode}
                    poolItemCount={state.activePool?.items.length ?? 0}
                    historyCount={state.records.length}
                    isPoolDrawerOpen={isPoolDrawerOpen}
                    isHistoryExpanded={isHistoryExpanded}
                    canPresent={canPresent}
                    onActionSlotChange={setActionSlotEl}
                    onSelectPool={(poolId) => {
                      dismissResultModal();
                      state.selectPool(poolId);
                    }}
                    onSelectMode={(modeId) => {
                      dismissResultModal();
                      state.selectMode(modeId);
                    }}
                    onRestoreExcluded={() => {
                      if (state.activePool) state.restorePoolExclusions(state.activePool.id);
                    }}
                    onTogglePoolDrawer={() => setIsPoolDrawerOpen((prev) => !prev)}
                    onToggleHistory={() => setIsHistoryExpanded((prev) => !prev)}
                    onEnterPresent={() => {
                      setIsPoolDrawerOpen(false);
                      setIsHistoryExpanded(false);
                      void enterPresent();
                    }}
                  />
                ) : null}

                <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
                  <div
                    ref={stageRef}
                    className={
                      isPresenting
                        ? "fixed inset-0 z-50 flex flex-col overflow-y-auto bg-zinc-50 p-3 sm:p-5 dark:bg-zinc-950"
                        : "flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-white dark:bg-zinc-900"
                    }
                  >
                    {isPresenting ? (
                      <PresentModeToolbar
                        onActionSlotChange={setActionSlotEl}
                        onExit={() => void exitPresent()}
                      />
                    ) : null}

                    {!state.activePool ? (
                      <NoPoolsStageState />
                    ) : !state.hasEnoughItems ? (
                      <InsufficientItemsStageState
                        poolName={state.activePool.name}
                        modeName={state.activeMode?.name ?? "This mode"}
                        minItemsRequired={state.minItemsRequired}
                      />
                    ) : ActiveModeComponent && state.activeMode ? (
                      <motion.div
                        key={`${state.activeMode.id}:${state.activePool.id}:${stageResetKey}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className={
                          isPresenting
                            ? "flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white text-base sm:text-lg [&_.text-2xl]:sm:text-4xl [&_.text-lg]:sm:text-2xl dark:border-zinc-800 dark:bg-zinc-900"
                            : "flex min-h-0 flex-1 flex-col"
                        }
                      >
                        <ActiveModeComponent
                          pool={state.activePool}
                          isRecording={state.isRecording}
                          densityTier={densityTier}
                          autoRunToken={autoRunToken}
                          onPickComplete={handlePickComplete}
                        />
                      </motion.div>
                    ) : null}

                    <PickResultModal
                      isOpen={modalResult !== null}
                      result={modalResult}
                      pool={state.activePool}
                      onClose={handleCloseModal}
                      onPickAgain={handlePickAgain}
                      onRemoveAndPickAgain={handleRemoveAndPickAgain}
                      onRemoveFromList={handleRemoveFromList}
                    />
                  </div>

                  {!isPresenting ? (
                    <PickHistoryBar
                      pool={state.activePool}
                      records={state.records}
                      isLoading={state.historyLoading}
                      isExpanded={isHistoryExpanded}
                      onToggleExpanded={() => setIsHistoryExpanded((prev) => !prev)}
                      onClearHistory={state.clearHistory}
                    />
                  ) : null}
                </div>
              </div>
            )}

            {!isPresenting ? (
              <PickPoolDrawer
                isOpen={isPoolDrawerOpen}
                pool={state.activePool}
                onBodyElementChange={setPoolDrawerBody}
                onClose={() => setIsPoolDrawerOpen(false)}
              />
            ) : null}
          </div>
        </PoolDrawerPortalContext.Provider>
      </TopBarActionPortalContext.Provider>
    </MotionConfig>
  );
}
