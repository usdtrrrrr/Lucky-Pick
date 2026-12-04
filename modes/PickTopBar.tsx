// modes/PickTopBar.tsx — Slim ~48px /pick control bar holding list dropdown, Manage, Mode popover, mode primary action slot, Pool, History, and Present
"use client";

import { ChevronDown, History, List, Maximize2, RotateCcw } from "lucide-react";
import Link from "next/link";
import type { ModeId, Pool } from "@/types";
import type { ModeModule } from "./mode-module.interface";
import { ModePickerPopover } from "./ModePickerPopover";

interface PickTopBarProps {
  pools: Pool[];
  activePool: Pool | null;
  excludedCount: number;
  enabledModes: ModeModule[];
  activeMode: ModeModule | null;
  poolItemCount: number;
  historyCount: number;
  isPoolDrawerOpen: boolean;
  isHistoryExpanded: boolean;
  canPresent: boolean;
  onActionSlotChange: (el: HTMLDivElement | null) => void;
  onSelectPool: (poolId: string) => void;
  onSelectMode: (modeId: ModeId) => void;
  onRestoreExcluded: () => void;
  onTogglePoolDrawer: () => void;
  onToggleHistory: () => void;
  onEnterPresent: () => void;
}

export function PickTopBar({
  pools,
  activePool,
  excludedCount,
  enabledModes,
  activeMode,
  poolItemCount,
  historyCount,
  isPoolDrawerOpen,
  isHistoryExpanded,
  canPresent,
  onActionSlotChange,
  onSelectPool,
  onSelectMode,
  onRestoreExcluded,
  onTogglePoolDrawer,
  onToggleHistory,
  onEnterPresent,
}: PickTopBarProps) {
  return (
    <div className="flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50/80 px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-900/70">
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <label htmlFor="pick-pool-select" className="sr-only">
          Saved list
        </label>
        <div className="relative min-w-[165px] sm:min-w-[190px]">
          <select
            id="pick-pool-select"
            value={activePool?.id ?? ""}
            disabled={pools.length === 0}
            onChange={(event) => onSelectPool(event.target.value)}
            className="h-8 w-full appearance-none rounded-lg border border-zinc-300 bg-white pl-2.5 pr-7 text-xs font-medium text-zinc-900 transition-colors hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-600 dark:focus-visible:outline-emerald-400"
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
            className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          />
        </div>

        <Link
          href="/lists"
          className="inline-flex h-8 items-center rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-emerald-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-950 dark:text-emerald-400 dark:hover:bg-zinc-800 dark:focus-visible:outline-emerald-400"
        >
          Manage
        </Link>

        <ModePickerPopover
          enabledModes={enabledModes}
          activeMode={activeMode}
          activePool={activePool}
          onSelectMode={onSelectMode}
        />

        {excludedCount > 0 ? (
          <button
            type="button"
            onClick={onRestoreExcluded}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 text-xs font-medium text-amber-800 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 whitespace-nowrap shrink-0 dark:border-amber-800/80 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/50"
          >
            <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {excludedCount} excluded · Restore
            </span>
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
        <div
          ref={onActionSlotChange}
          className="flex flex-wrap items-center gap-1.5 shrink-0"
        />

        <button
          type="button"
          onClick={onTogglePoolDrawer}
          aria-expanded={isPoolDrawerOpen}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:focus-visible:outline-emerald-400 ${
            isPoolDrawerOpen
              ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200"
              : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
          }`}
        >
          <List className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Pool</span>
          <span className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[11px] leading-none tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
            {poolItemCount}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleHistory}
          aria-expanded={isHistoryExpanded}
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:focus-visible:outline-emerald-400 ${
            isHistoryExpanded
              ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200"
              : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50"
          }`}
        >
          <History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>History</span>
          <span className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[11px] leading-none tabular-nums text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
            {historyCount}
          </span>
        </button>

        <button
          type="button"
          onClick={onEnterPresent}
          disabled={!canPresent}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
        >
          <Maximize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Present</span>
        </button>
      </div>
    </div>
  );
}
