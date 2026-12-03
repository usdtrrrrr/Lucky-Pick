"use client";

import {
  ChevronDown,
  Dices,
  Disc,
  Flame,
  Flag,
  Gift,
  Grid3x3,
  Hash,
  History,
  Layers,
  Magnet,
  Maximize2,
  RotateCcw,
  Shuffle,
  Triangle,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ModeId, Pool } from "@/types";
import type { ModeModule } from "./mode-module.interface";

interface PickTopBarProps {
  pools: Pool[];
  activePool: Pool | null;
  excludedCount: number;
  enabledModes: ModeModule[];
  activeMode: ModeModule | null;
  recordsCount: number;
  isHistoryOpen: boolean;
  canPresent: boolean;
  onSelectPool: (poolId: string) => void;
  onSelectMode: (modeId: ModeId) => void;
  onRestoreExcluded: () => void;
  onToggleHistory: () => void;
  onEnterPresent: () => void;
}

const MODE_ICON_MAP: Record<string, LucideIcon> = {
  "weighted-draw": Shuffle,
  "spin-wheel": Disc,
  "flip-card": Layers,
  "slot-machine": Grid3x3,
  "gift-box": Gift,
  "duck-race": Flag,
  plinko: Triangle,
  "hot-potato": Flame,
  "claw-machine": Magnet,
  "coin-dice": Dices,
  "team-splitter": Users,
  "digit-roller": Hash,
};

export function PickTopBar({
  pools,
  activePool,
  excludedCount,
  enabledModes,
  activeMode,
  recordsCount,
  isHistoryOpen,
  canPresent,
  onSelectPool,
  onSelectMode,
  onRestoreExcluded,
  onToggleHistory,
  onEnterPresent,
}: PickTopBarProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-zinc-200 bg-zinc-50/70 px-4 py-3 lg:flex-row lg:items-center lg:gap-4 dark:border-zinc-800 dark:bg-zinc-900/50">
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <label htmlFor="pick-pool-select" className="sr-only">
          Saved list
        </label>
        <div className="relative min-w-[200px] flex-1 sm:flex-initial">
          <select
            id="pick-pool-select"
            value={activePool?.id ?? ""}
            disabled={pools.length === 0}
            onChange={(event) => onSelectPool(event.target.value)}
            className="h-9 w-full appearance-none rounded-lg border border-zinc-300 bg-white pl-3 pr-8 text-xs font-medium text-zinc-900 transition-colors hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-600 dark:focus-visible:outline-emerald-400"
          >
            {pools.length === 0 ? (
              <option value="">No saved lists</option>
            ) : (
              pools.map((pool) => (
                <option key={pool.id} value={pool.id}>
                  {pool.name}
                  {pool.kind === "range" ? " [Range]" : ""} ({pool.items.length})
                </option>
              ))
            )}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          />
        </div>

        <Link
          href="/lists"
          className="inline-flex h-9 items-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-emerald-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-950 dark:text-emerald-400 dark:hover:bg-zinc-800 dark:focus-visible:outline-emerald-400"
        >
          Manage
        </Link>

        {excludedCount > 0 ? (
          <button
            type="button"
            onClick={onRestoreExcluded}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 whitespace-nowrap shrink-0 dark:border-amber-800/80 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/50"
          >
            <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {excludedCount} excluded - Restore all
            </span>
          </button>
        ) : null}
      </div>

      <div
        role="group"
        aria-label="Pick modes"
        className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5"
      >
        {enabledModes.map((mode) => {
          const isSelected = mode.id === activeMode?.id;
          const needsMoreItems =
            activePool !== null && activePool.items.length < mode.minItems;
          const Icon = MODE_ICON_MAP[mode.id] ?? Shuffle;
          const accessibleLabel = needsMoreItems
            ? `${mode.name}: ${mode.description} (Requires at least ${mode.minItems} items)`
            : `${mode.name}: ${mode.description}`;

          return (
            <button
              key={mode.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={accessibleLabel}
              title={mode.description}
              onClick={() => onSelectMode(mode.id)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:focus-visible:outline-emerald-400 ${
                isSelected
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{mode.name}</span>
              {needsMoreItems ? (
                <span className="font-mono text-[11px] tabular-nums text-amber-700 dark:text-amber-400">
                  · Min {mode.minItems}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleHistory}
          aria-expanded={isHistoryOpen}
          className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:focus-visible:outline-emerald-400 ${
            isHistoryOpen
              ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200"
              : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
          }`}
        >
          <History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>History</span>
          <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
            {recordsCount}
          </span>
        </button>

        <button
          type="button"
          onClick={onEnterPresent}
          disabled={!canPresent}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
        >
          <Maximize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Present</span>
        </button>
      </div>
    </div>
  );
}
