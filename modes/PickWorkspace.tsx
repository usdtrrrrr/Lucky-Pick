"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import type { ModeModule } from "./mode-module.interface";
import { PickHistoryPanel } from "./PickHistoryPanel";
import { PickWorkspaceSidebar } from "./PickWorkspaceSidebar";
import { usePickWorkspaceState } from "./usePickWorkspaceState";

interface PickWorkspaceProps {
  modes?: ModeModule[];
}

export function PickWorkspace({ modes }: PickWorkspaceProps) {
  const {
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
    selectPool,
    selectMode,
    recordPick,
    clearHistory,
  } = usePickWorkspaceState(modes);

  const ActiveModeComponent = activeMode?.Component ?? null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-1 flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 text-balance dark:text-zinc-50">
              Pick Studio
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Choose a saved list and pick mode. Every completed pick is stored
              in pick history.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono tabular-nums">
              {pools.length} {pools.length === 1 ? "list" : "lists"}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {enabledModes.length}{" "}
              {enabledModes.length === 1 ? "mode" : "modes"}
            </span>
          </div>
        </div>

        {combinedError ? (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{combinedError}</span>
          </div>
        ) : null}

        {poolsLoading ? (
          <div className="grid min-h-[480px] overflow-hidden rounded-xl border border-zinc-200 bg-white lg:grid-cols-[280px_minmax(0,1fr)] dark:border-zinc-800 dark:bg-zinc-900">
            <div className="space-y-3 border-b border-zinc-200 p-4 lg:border-b-0 lg:border-r dark:border-zinc-800">
              <div className="h-6 w-28 animate-pulse rounded bg-zinc-200/70 dark:bg-zinc-800" />
              <div className="h-9 w-full animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-800/60" />
              <div className="h-9 w-5/6 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-800/60" />
            </div>
            <div className="space-y-4 p-5">
              <div className="h-7 w-52 animate-pulse rounded bg-zinc-200/70 dark:bg-zinc-800" />
              <div className="h-32 w-full animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800/50" />
            </div>
          </div>
        ) : (
          <div className="grid min-h-[520px] overflow-hidden rounded-xl border border-zinc-200 bg-white lg:grid-cols-[280px_minmax(0,1fr)] dark:border-zinc-800 dark:bg-zinc-900">
            <PickWorkspaceSidebar
              pools={pools}
              activePool={activePool}
              enabledModes={enabledModes}
              activeMode={activeMode}
              onSelectPool={selectPool}
              onSelectMode={selectMode}
            />

            <div className="flex min-w-0 flex-1 flex-col bg-white dark:bg-zinc-900">
              {!activePool ? (
                <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                  <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    No lists available yet
                  </h2>
                  <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                    Create a list and add items in the List Manager before
                    running a pick.
                  </p>
                  <Link
                    href="/lists"
                    className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white hover:bg-emerald-700 whitespace-nowrap dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                  >
                    <span>Go to List Manager</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <>
                  {!hasEnoughItems ? (
                    <div className="flex flex-col items-center justify-center border-b border-zinc-200 px-6 py-16 text-center dark:border-zinc-800">
                      <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                        &ldquo;{activePool.name}&rdquo; needs more items
                      </h2>
                      <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                        {activeMode?.name ?? "This mode"} requires at least{" "}
                        <span className="font-mono tabular-nums">
                          {minItemsRequired}
                        </span>{" "}
                        {minItemsRequired === 1 ? "item" : "items"}. Add items
                        in the List Manager or switch modes.
                      </p>
                      <Link
                        href="/lists"
                        className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white hover:bg-emerald-700 whitespace-nowrap dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                      >
                        <span>Edit list</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  ) : ActiveModeComponent && activeMode ? (
                    <motion.div
                      key={`${activeMode.id}:${activePool.id}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <ActiveModeComponent
                        pool={activePool}
                        isRecording={isRecording}
                        onPickComplete={async (result) => {
                          await recordPick(result);
                        }}
                      />
                    </motion.div>
                  ) : null}

                  <PickHistoryPanel
                    key={activePool.id}
                    pool={activePool}
                    records={records}
                    isLoading={historyLoading}
                    onClearHistory={clearHistory}
                  />
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
