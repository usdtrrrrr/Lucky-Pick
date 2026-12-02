"use client";

import { Dices, RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult } from "@/types";
import type { ModeRendererProps } from "../mode-module.interface";
import {
  computeItemProbabilities,
  getItemWeight,
  pickOneWeighted,
  runWeightedDraw,
} from "./weighted-draw.logic";

const ROLL_DURATION_MS = 640;
const ROLL_TICK_MS = 70;

export function WeightedDrawView({
  pool,
  isRecording,
  onPickComplete,
}: ModeRendererProps) {
  const prefersReducedMotion = useReducedMotion();
  const [drawCount, setDrawCount] = useState(1);
  const [allowDuplicates, setAllowDuplicates] = useState(false);
  const [isRolling, setIsRolling] = useState(false);
  const [previewLabel, setPreviewLabel] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ModePickResult | null>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { totalWeight, probabilitiesByItemId } = useMemo(
    () => computeItemProbabilities(pool.items),
    [pool.items]
  );

  const maxDrawCount = allowDuplicates
    ? Math.max(1, Math.min(10, pool.items.length * 2))
    : Math.max(1, Math.min(10, pool.items.length));
  const clampedDrawCount = Math.min(drawCount, maxDrawCount);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const selectedIds = useMemo(
    () => new Set(lastResult?.selectedItems.map((item) => item.id) ?? []),
    [lastResult]
  );

  function executeFinalDraw() {
    const result = runWeightedDraw(pool, {
      drawCount: clampedDrawCount,
      allowDuplicates,
    });
    setLastResult(result);
    setPreviewLabel(null);
    setIsRolling(false);
    void onPickComplete(result);
  }

  function handleRunDraw() {
    if (pool.items.length === 0 || isRolling || isRecording) {
      return;
    }

    if (prefersReducedMotion || pool.items.length === 1) {
      executeFinalDraw();
      return;
    }

    setIsRolling(true);
    setPreviewLabel(pickOneWeighted(pool.items).label);

    intervalRef.current = setInterval(() => {
      setPreviewLabel(pickOneWeighted(pool.items).label);
    }, ROLL_TICK_MS);

    timeoutRef.current = setTimeout(() => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      executeFinalDraw();
    }, ROLL_DURATION_MS);
  }

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div className="min-w-0 space-y-0.5">
          <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {pool.name}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Weighted Random Draw</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {pool.items.length} {pool.items.length === 1 ? "item" : "items"}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total weight {formatWeight(totalWeight)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="whitespace-nowrap">Draw count</span>
            <select
              value={clampedDrawCount}
              onChange={(event) => setDrawCount(Number(event.target.value))}
              disabled={isRolling || pool.items.length === 0}
              aria-label="Number of items to draw"
              className="h-9 rounded-md border border-zinc-300 bg-white px-2.5 font-mono text-xs tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400"
            >
              {Array.from({ length: maxDrawCount }, (_, index) => index + 1).map(
                (count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                )
              )}
            </select>
          </label>

          {clampedDrawCount > 1 ? (
            <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 whitespace-nowrap dark:text-zinc-400">
              <input
                type="checkbox"
                checked={allowDuplicates}
                onChange={(event) => setAllowDuplicates(event.target.checked)}
                disabled={isRolling}
                className="h-3.5 w-3.5 rounded border-zinc-300 accent-emerald-600 dark:border-zinc-700 dark:accent-emerald-400"
              />
              <span>Allow repeats</span>
            </label>
          ) : null}

          <button
            type="button"
            onClick={handleRunDraw}
            disabled={pool.items.length === 0 || isRolling || isRecording}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
          >
            {lastResult ? (
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Dices className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isRolling
                ? "Drawing..."
                : lastResult
                  ? "Draw again"
                  : "Run draw"}
            </span>
          </button>
        </div>
      </div>

      <div className="border-b border-zinc-200 bg-zinc-50/70 px-5 py-10 dark:border-zinc-800 dark:bg-zinc-950/40">
        <div className="mx-auto flex min-h-[124px] max-w-xl flex-col items-center justify-center text-center">
          <AnimatePresence mode="wait">
            {isRolling ? (
              <motion.div
                key={`rolling-${previewLabel ?? "tick"}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.06 }}
                className="space-y-1.5"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Drawing from weighted pool
                </p>
                <p className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {previewLabel}
                </p>
              </motion.div>
            ) : lastResult ? (
              <motion.div
                key={lastResult.executedAt}
                initial={{ opacity: 0, scale: 0.96, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="w-full space-y-3"
              >
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {lastResult.selectedItems.length === 1
                    ? "Selected item"
                    : `Selected ${lastResult.selectedItems.length} items`}
                </p>

                <ul className="space-y-2" role="list">
                  {lastResult.selectedItems.map((item, index) => {
                    const odds =
                      (lastResult.probabilitiesByItemId[item.id] ?? 0) * 100;
                    return (
                      <li
                        key={`${item.id}-${index}`}
                        className="flex flex-col items-center justify-center gap-1"
                      >
                        <span className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
                          {item.label}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                          Weight {formatWeight(getItemWeight(item))} ·{" "}
                          {odds.toFixed(1)}% base odds
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            ) : (
              <motion.div
                key="ready-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="space-y-1.5"
              >
                <p className="text-base font-medium text-zinc-900 dark:text-zinc-100">
                  Ready to draw
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Each item is selected proportionally to its weight, and every
                  result is saved to pick history.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between px-5 py-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span>Pool odds</span>
          <div className="flex items-center gap-6">
            <span className="w-16 text-right">Weight</span>
            <span className="w-16 text-right">Odds</span>
          </div>
        </div>

        <ul
          role="list"
          className="divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800"
        >
          {pool.items.map((item) => {
            const isPicked = selectedIds.has(item.id);
            const odds = (probabilitiesByItemId[item.id] ?? 0) * 100;

            return (
              <li
                key={item.id}
                className={`flex items-center justify-between gap-4 px-5 py-2.5 text-sm transition-colors duration-150 ${
                  isPicked
                    ? "bg-emerald-50/90 text-zinc-950 dark:bg-emerald-950/40 dark:text-zinc-50"
                    : "text-zinc-800 dark:text-zinc-200"
                }`}
              >
                <span className="truncate font-medium">{item.label}</span>
                <div className="flex items-center gap-6 shrink-0 font-mono text-xs tabular-nums">
                  <span className="w-16 text-right text-zinc-600 dark:text-zinc-300">
                    {formatWeight(getItemWeight(item))}
                  </span>
                  <span className="w-16 text-right text-zinc-500 dark:text-zinc-400">
                    {odds.toFixed(1)}%
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
