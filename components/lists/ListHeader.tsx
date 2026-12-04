"use client";

import { Check, Pencil, Trash2, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import { Button, Chip } from "@/components/ui";
import type { Pool } from "@/types";

interface ListHeaderProps {
  pool: Pool;
  totalWeight: number;
  onRenamePool: (
    id: string,
    name: string,
    description?: string
  ) => Promise<Pool | null>;
  onDeletePool: (id: string) => Promise<boolean>;
}

export function ListHeader({
  pool,
  totalWeight,
  onRenamePool,
  onDeletePool,
}: ListHeaderProps) {
  const [isEditingMeta, setIsEditingMeta] = useState(false);
  const [metaName, setMetaName] = useState(pool.name);
  const [metaDescription, setMetaDescription] = useState(
    pool.description ?? ""
  );
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  async function handleSaveMeta(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!metaName.trim()) {
      return;
    }
    const updated = await onRenamePool(pool.id, metaName, metaDescription);
    if (updated) {
      setIsEditingMeta(false);
    }
  }

  return (
    <div className="border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
      {isEditingMeta ? (
        <form onSubmit={handleSaveMeta} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="edit-pool-name"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                List name
              </label>
              <input
                id="edit-pool-name"
                type="text"
                value={metaName}
                onChange={(event) => setMetaName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setIsEditingMeta(false);
                  }
                }}
                autoFocus
                required
                className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="edit-pool-description"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Description
              </label>
              <input
                id="edit-pool-description"
                type="text"
                value={metaDescription}
                onChange={(event) => setMetaDescription(event.target.value)}
                placeholder="Optional note"
                className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditingMeta(false)}
              className="inline-flex h-8 items-center gap-1 rounded-md px-3 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 whitespace-nowrap dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              disabled={!metaName.trim()}
              className="inline-flex h-8 items-center gap-1 rounded-md bg-emerald-600 px-3 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-display text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                {pool.name}
              </h2>
              {pool.kind === "range" ? (
                <Chip variant="ticket" size="sm">
                  Range
                </Chip>
              ) : null}
            </div>
            {pool.description ? (
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {pool.description}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-mono tabular-nums">
                {pool.items.length}{" "}
                {pool.kind === "range"
                  ? pool.items.length === 1
                    ? "number"
                    : "numbers"
                  : pool.items.length === 1
                    ? "item"
                    : "items"}
              </span>
              <span aria-hidden="true">·</span>
              {pool.kind === "range" && pool.range ? (
                <span className="font-mono tabular-nums">
                  {pool.range.min} to {pool.range.max} (step {pool.range.step})
                </span>
              ) : (
                <span className="font-mono tabular-nums">
                  Total weight {formatWeight(totalWeight)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isConfirmingDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-rose-700 dark:text-rose-400">
                  Delete list?
                </span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => void onDeletePool(pool.id)}
                >
                  Confirm
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsConfirmingDelete(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setMetaName(pool.name);
                    setMetaDescription(pool.description ?? "");
                    setIsEditingMeta(true);
                  }}
                  icon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Rename
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsConfirmingDelete(true)}
                  icon={<Trash2 className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />}
                >
                  Delete
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
