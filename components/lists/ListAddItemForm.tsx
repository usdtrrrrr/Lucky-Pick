"use client";

import { ClipboardPaste, Plus } from "lucide-react";
import { type FormEvent } from "react";

interface ListAddItemFormProps {
  itemLabel: string;
  itemWeight: string;
  showBulkPaste: boolean;
  onItemLabelChange: (value: string) => void;
  onItemWeightChange: (value: string) => void;
  onToggleBulkPaste: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function ListAddItemForm({
  itemLabel,
  itemWeight,
  showBulkPaste,
  onItemLabelChange,
  onItemWeightChange,
  onToggleBulkPaste,
  onSubmit,
}: ListAddItemFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-2.5 border-b border-zinc-200 px-5 py-3.5 sm:flex-row sm:items-center dark:border-zinc-800"
    >
      <input
        type="text"
        value={itemLabel}
        onChange={(event) => onItemLabelChange(event.target.value)}
        placeholder="Add an item..."
        aria-label="New item label"
        className="h-10 min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
      />

      <div className="flex items-center gap-2">
        <input
          type="number"
          inputMode="decimal"
          step="any"
          min="0.01"
          value={itemWeight}
          onChange={(event) => onItemWeightChange(event.target.value)}
          placeholder="Weight (opt.)"
          aria-label="Optional weight"
          className="h-10 w-32 rounded-lg border border-zinc-300 bg-white px-3 font-mono text-sm tabular-nums text-zinc-950 placeholder:font-sans placeholder:text-xs placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
        />

        <button
          type="submit"
          disabled={!itemLabel.trim()}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add</span>
        </button>

        <button
          type="button"
          onClick={onToggleBulkPaste}
          aria-expanded={showBulkPaste}
          className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            showBulkPaste
              ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-950/50 dark:text-emerald-300"
              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          }`}
        >
          <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Bulk paste</span>
        </button>
      </div>
    </form>
  );
}
