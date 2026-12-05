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
  StageSkipButton,
} from "./PickStageStates";
import { PickTopBar } from "./PickTopBar";
import { useFocusMode } from "./useFocusMode";
import { usePacingSkip } from "./usePacingSkip";
import { usePickStageActions } from "./usePickStageActions";
import { usePickWorkspaceState } from "./usePickWorkspaceState";
import { usePresentMode } from "./usePresentMode";

interface PickWorkspaceProps {
  modes: ModeModule[];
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

  const { isRunActive, registerRunControl, triggerSkip } = usePacingSkip();

  const registerPrimaryAction = useCallback((handler: (() => void) | null) => {
    primaryActionRef.current = handler;
  }, []);

  const { isFocusMode, toggleFocus } = useFocusMode({
    onTriggerPrimaryAction: () => {
      primaryActionRef.current?.();
    },
    disabled: isPresenting,
    isRunActive,
  });

  const {
    modalResult,
    stageResetKey,
    autoRunToken,
    dismissResultModal,
    flushPendingModal,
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

  const handleSkipRun = useCallback(() => {
    triggerSkip();
    flushPendingModal();
  }, [flushPendingModal, triggerSkip]);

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
      registerRunControl,
    }),
    [actionSlotEl, registerPrimaryAction, registerRunControl]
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
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border-2 border-rose-800 bg-transparent shadow-xl dark:border-rose-950">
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
                    isFocusMode={isFocusMode}
                    isRunActive={isRunActive}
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
                    onToggleFocus={toggleFocus}
                    onSkipRun={handleSkipRun}
                  />
                ) : null}

                <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
                  <div
                    ref={stageRef}
                    onClick={(event) => {
                      if (!isRunActive) return;
                      const el = event.target as HTMLElement | null;
                      if (el?.closest("button, a, input, select, textarea, [role='button'], [role='dialog']")) return;
                      handleSkipRun();
                    }}
                    className={
                      isPresenting
                        ? "fixed inset-0 z-50 flex flex-col overflow-y-auto arcade-backdrop p-3 sm:p-5"
                        : "relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto arcade-backdrop arcade-stage-frame m-1.5 sm:m-2"
                    }
                  >
                    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-white/25 via-white/5 to-transparent dark:from-white/5" />

                    {isPresenting ? (
                      <PresentModeToolbar
                        onActionSlotChange={setActionSlotEl}
                        onExit={() => void exitPresent()}
                        isRunActive={isRunActive}
                        onSkipRun={handleSkipRun}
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
                            ? "flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-2xl arcade-stage-frame arcade-backdrop text-base sm:text-lg [&_.text-2xl]:sm:text-4xl [&_.text-lg]:sm:text-2xl"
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

                    {isRunActive ? <StageSkipButton onSkip={handleSkipRun} /> : null}

                    <PickResultModal
                      isOpen={modalResult !== null} result={modalResult} pool={state.activePool}
                      onClose={handleCloseModal} onPickAgain={handlePickAgain}
                      onRemoveAndPickAgain={handleRemoveAndPickAgain} onRemoveFromList={handleRemoveFromList}
                    />
                  </div>

                  {!isPresenting ? (
                    <PickHistoryBar
                      pool={state.activePool} records={state.records} isLoading={state.historyLoading}
                      isExpanded={isHistoryExpanded} onToggleExpanded={() => setIsHistoryExpanded((prev) => !prev)}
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
