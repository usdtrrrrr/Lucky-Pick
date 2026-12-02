"use client";

import Link from "next/link";
import type { ModeId, Pool } from "@/types";
import type { ModeModule } from "./mode-module.interface";

interface PickWorkspaceSidebarProps {
  pools: Pool[];
  activePool: Pool | null;
  enabledModes: ModeModule[];
  activeMode: ModeModule | null;
  onSelectPool: (poolId: string) => void;
  onSelectMode: (modeId: ModeId) => void;
}

export function PickWorkspaceSidebar({
  pools,
  activePool,
  enabledModes,
  activeMode,
  onSelectPool,
  onSelectMode,
}: PickWorkspaceSidebarProps) {
  return (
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
                    onClick={() => onSelectPool(pool.id)}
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
              activePool !== null && activePool.items.length < mode.minItems;

            return (
              <li key={mode.id}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectMode(mode.id)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors duration-150 ${
                    isSelected
                      ? "border-emerald-600 bg-white text-zinc-950 dark:border-emerald-400 dark:bg-zinc-950 dark:text-zinc-50"
                      : "border-zinc-200 bg-white/60 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-zinc-700"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold">{mode.name}</span>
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
  );
}
