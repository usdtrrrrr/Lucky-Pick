"use client";

import { Check, Pencil, Trash2, X } from "lucide-react";
import { motion } from "motion/react";
import { type FormEvent, useState } from "react";
import {
  formatWeight,
  getEffectiveWeight,
  parseWeightInput,
} from "@/lib/lists/parse-bulk-items";
import type { PoolItem } from "@/types";

interface ItemRowProps {
  item: PoolItem;
  totalWeight: number;
  onUpdate: (
    itemId: string,
    patch: { label?: string; weight?: number }
  ) => Promise<void>;
  onRemove: (itemId: string) => Promise<void>;
}

export function ItemRow({
  item,
  totalWeight,
  onUpdate,
  onRemove,
}: ItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftLabel, setDraftLabel] = useState(item.label);
  const [draftWeight, setDraftWeight] = useState(
    item.weight !== undefined ? String(item.weight) : ""
  );
  const [isBusy, setIsBusy] = useState(false);

  const effectiveWeight = getEffectiveWeight(item);
  const sharePercent =
    totalWeight > 0 ? (effectiveWeight / totalWeight) * 100 : 0;

  function beginEdit() {
    setDraftLabel(item.label);
    setDraftWeight(item.weight !== undefined ? String(item.weight) : "");
    setIsEditing(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draftLabel.trim() || isBusy) {
      return;
    }

    setIsBusy(true);
    const parsedWeight = parseWeightInput(draftWeight);
    await onUpdate(item.id, {
      label: draftLabel.trim(),
      weight: parsedWeight,
    });
    setIsBusy(false);
    setIsEditing(false);
  }

  async function handleRemove() {
    if (isBusy) {
      return;
    }
    setIsBusy(true);
    await onRemove(item.id);
    setIsBusy(false);
  }

  if (isEditing) {
    return (
      <motion.li
        layout="position"
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="px-5 py-2.5 bg-zinc-50/90 dark:bg-zinc-800/40"
      >
        <form
          onSubmit={handleSave}
          className="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <input
            type="text"
            value={draftLabel}
            onChange={(event) => setDraftLabel(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setIsEditing(false);
              }
            }}
            aria-label="Edit item label"
            autoFocus
            required
            className="h-9 min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400"
          />

          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="decimal"
              step="any"
              min="0.01"
              value={draftWeight}
              onChange={(event) => setDraftWeight(event.target.value)}
              placeholder="Weight (1)"
              aria-label="Edit optional weight"
              className="h-9 w-28 rounded-md border border-zinc-300 bg-white px-3 font-mono text-sm tabular-nums text-zinc-950 placeholder:font-sans placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
            />

            <button
              type="submit"
              disabled={!draftLabel.trim() || isBusy}
              aria-label="Save item changes"
              className="inline-flex h-9 items-center gap-1 rounded-md bg-emerald-600 px-3 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save</span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditing(false)}
              aria-label="Cancel editing item"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 shrink-0 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </motion.li>
    );
  }

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      className="group grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-4 px-5 py-2.5 transition-colors duration-150 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
    >
      <span className="truncate text-sm text-zinc-900 dark:text-zinc-100">
        {item.label}
      </span>

      <span className="w-16 text-right font-mono text-xs tabular-nums text-zinc-600 dark:text-zinc-300">
        {item.weight !== undefined ? formatWeight(item.weight) : "1"}
      </span>

      <span className="w-16 text-right font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
        {sharePercent.toFixed(1)}%
      </span>

      <div className="flex w-16 items-center justify-end gap-1">
        <button
          type="button"
          onClick={beginEdit}
          aria-label={`Edit ${item.label}`}
          className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-emerald-600 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleRemove}
          disabled={isBusy}
          aria-label={`Remove ${item.label}`}
          className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-rose-600 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </motion.li>
  );
}
