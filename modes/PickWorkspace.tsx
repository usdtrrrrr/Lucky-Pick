"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { usePickHistory, usePools } from "@/hooks";
import type { ModeId } from "@/types";
import type { ModeModule } from "./mode-module.interface";
import { PickHistoryPanel } from "./PickHistoryPanel";
import { listEnabledModes } from "./registry";

interface PickWorkspaceProps {
  modes?: ModeModule[];
}

export function PickWorkspace({ modes }: PickWorkspaceProps) {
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
  const ActiveModeComponent = activeMode?.Component ?? null;
  const minItemsRequired = activeMode?.minItems ?? 1;
  const hasEnoughItems =
    activePool !== null && activePool.items.length >= minItemsRequired;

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
            <aside className="flex flex-col border-b border-zinc-200 bg-zinc-50/70 lg:border-b-0 lg:border-r dark:border-zinc-800 dark:bg-zinc-900/40">
              <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3.5 dark:border-zinc-800">
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Saved lists
                </h2>
                <Link
                  href="/lists"
                  className="text-xs font-medium text-emerald-700 hover:underline whitespace-nowrap dark:text-emerald-400"
                >
                  Manage
                </Link>
              </div>

              <div className="border-b border-zinc-200 p-2 dark:border-zinc-800">
                {pools.length === 0 ? (
                  <div className="px-3 py-5 text-xs text-zinc-500 dark:text-zinc-400">
                    No saved lists yet.
                  </div>
                ) : (
                  <ul className="space-y-1" role="list">
                    {pools.map((pool) => {
                      const isSelected = pool.id === activePool?.id;
                      return (
                        <li key={pool.id}>
                          <button
                            type="button"
                            aria-current={isSelected ? "true" : undefined}
                            onClick={() => setSelectedPoolId(pool.id)}
                            className={`flex w-full items-baseline justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors duration-150 ${
                              isSelected
                                ? "bg-emerald-50 text-zinc-950 dark:bg-emerald-950/45 dark:text-zinc-50"
                                : "text-zinc-700 hover:bg-zinc-200/60 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-50"
                            }`}
                          >
                            <span className="truncate text-sm font-medium">
                              {pool.name}
                            </span>
                            <span className="font-mono text-xs tabular-nums text-zinc-500 shrink-0 dark:text-zinc-400">
                              {pool.items.length}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="space-y-2.5 p-4">
                <h2 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Pick mode
                </h2>
                <ul className="space-y-2" role="list">
                  {enabledModes.map((mode) => {
                    const isSelected = mode.id === activeMode?.id;
                    const needsMoreItems =
                      activePool !== null &&
                      activePool.items.length < mode.minItems;

                    return (
                      <li key={mode.id}>
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedModeId(mode.id)}
                          className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors duration-150 ${
                            isSelected
                              ? "border-emerald-600 bg-white text-zinc-950 dark:border-emerald-400 dark:bg-zinc-950 dark:text-zinc-50"
                              : "border-zinc-200 bg-white/60 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-zinc-700"
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold">
                              {mode.name}
                            </span>
                            {needsMoreItems ? (
                              <span className="font-mono text-[11px] tabular-nums text-amber-700 shrink-0 dark:text-amber-400">
                                Min {mode.minItems}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                            {mode.description}
                          </p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>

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
