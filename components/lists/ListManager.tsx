"use client";

import { AlertCircle, Plus } from "lucide-react";
import { MotionConfig } from "motion/react";
import { type FormEvent, useMemo, useState } from "react";
import { usePools } from "@/hooks";
import { ListDetailPanel } from "./ListDetailPanel";
import { ListSidebar } from "./ListSidebar";

export function ListManager() {
  const {
    pools,
    isLoading,
    error,
    createPool,
    createRangePool,
    updateRangePool,
    renamePool,
    deletePool,
    addItem,
    addItemsBulk,
    updateItem,
    removeItem,
  } = usePools();

  const [selectedPoolId, setSelectedPoolId] = useState<string | null>(null);
  const [quickListName, setQuickListName] = useState("");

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

  const totalItemsCount = useMemo(
    () => pools.reduce((sum, pool) => sum + pool.items.length, 0),
    [pools]
  );

  async function handleQuickCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!quickListName.trim()) {
      return;
    }
    const created = await createPool(quickListName);
    if (created) {
      setQuickListName("");
      setSelectedPoolId(created.id);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-1 flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 text-balance dark:text-zinc-50">
              List Manager
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Create, organize, and weight your pick lists. Changes persist
              automatically in this browser.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-mono tabular-nums">
              {pools.length} {pools.length === 1 ? "list" : "lists"}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {totalItemsCount} total{" "}
              {totalItemsCount === 1 ? "item" : "items"}
            </span>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        {isLoading ? (
          <div className="grid min-h-[480px] overflow-hidden rounded-xl border border-zinc-200 bg-white lg:grid-cols-[280px_minmax(0,1fr)] dark:border-zinc-800 dark:bg-zinc-900">
            <div className="space-y-3 border-b border-zinc-200 p-4 lg:border-b-0 lg:border-r dark:border-zinc-800">
              <div className="h-8 w-full animate-pulse rounded-md bg-zinc-200/70 dark:bg-zinc-800" />
              <div className="h-9 w-full animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-800/60" />
              <div className="h-9 w-5/6 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-800/60" />
            </div>
            <div className="space-y-4 p-5">
              <div className="h-6 w-48 animate-pulse rounded bg-zinc-200/70 dark:bg-zinc-800" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
              <div className="space-y-2.5 pt-2">
                <div className="h-11 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/50" />
                <div className="h-11 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/50" />
                <div className="h-11 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800/50" />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid min-h-[520px] overflow-hidden rounded-xl border border-zinc-200 bg-white lg:grid-cols-[280px_minmax(0,1fr)] dark:border-zinc-800 dark:bg-zinc-900">
            <ListSidebar
              pools={pools}
              selectedPoolId={activePool?.id ?? null}
              onSelect={setSelectedPoolId}
              onCreate={createPool}
              onCreateRange={createRangePool}
              onRename={(id, name) => renamePool(id, name)}
              onDelete={deletePool}
            />

            {activePool ? (
              <ListDetailPanel
                key={activePool.id}
                pool={activePool}
                onRenamePool={renamePool}
                onDeletePool={deletePool}
                onUpdateRange={(id, range) => updateRangePool(id, range)}
                onAddItem={addItem}
                onAddItemsBulk={addItemsBulk}
                onUpdateItem={updateItem}
                onRemoveItem={removeItem}
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  Create your first list
                </h2>
                <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                  Start a pool of choices, then add items individually or paste
                  them one per line with optional weights.
                </p>
                <form
                  onSubmit={handleQuickCreate}
                  className="mt-6 flex w-full max-w-sm items-center gap-2"
                >
                  <input
                    type="text"
                    value={quickListName}
                    onChange={(event) => setQuickListName(event.target.value)}
                    placeholder="e.g. Team Standup Order"
                    aria-label="First list name"
                    required
                    className="h-10 min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
                  />
                  <button
                    type="submit"
                    disabled={!quickListName.trim()}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Create</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
