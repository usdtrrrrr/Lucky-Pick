"use client";

import { Check, Pencil, Trash2, X } from "lucide-react";
import { motion } from "motion/react";
import { type FormEvent } from "react";
import type { Pool } from "@/types";

interface ListSidebarItemProps {
  pool: Pool;
  isSelected: boolean;
  isEditing: boolean;
  editingName: string;
  isConfirmingDelete: boolean;
  onSelect: () => void;
  onStartRename: () => void;
  onEditingNameChange: (value: string) => void;
  onSubmitRename: (event: FormEvent<HTMLFormElement>) => void;
  onCancelRename: () => void;
  onRequestDelete: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
}

export function ListSidebarItem({
  pool,
  isSelected,
  isEditing,
  editingName,
  isConfirmingDelete,
  onSelect,
  onStartRename,
  onEditingNameChange,
  onSubmitRename,
  onCancelRename,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}: ListSidebarItemProps) {
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
    >
      {isEditing ? (
        <form
          onSubmit={onSubmitRename}
          className="flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-white px-2 py-1.5 dark:border-emerald-400 dark:bg-zinc-950"
        >
          <input
            type="text"
            value={editingName}
            onChange={(event) => onEditingNameChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                onCancelRename();
              }
            }}
            aria-label={`Rename ${pool.name}`}
            autoFocus
            className="h-7 min-w-0 flex-1 bg-transparent px-1 text-sm text-zinc-950 focus:outline-none dark:text-zinc-50"
          />
          <button
            type="submit"
            aria-label="Save list name"
            className="flex h-7 w-7 items-center justify-center rounded text-emerald-600 transition-colors hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
          >
            <Check className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onCancelRename}
            aria-label="Cancel rename"
            className="flex h-7 w-7 items-center justify-center rounded text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </form>
      ) : isConfirmingDelete ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 dark:border-rose-900/60 dark:bg-rose-950/40">
          <span className="truncate text-xs font-medium text-rose-700 dark:text-rose-300">
            Delete &ldquo;{pool.name}&rdquo;?
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onConfirmDelete}
              className="h-7 rounded bg-rose-600 px-2 text-xs font-medium text-white transition-colors hover:bg-rose-700 whitespace-nowrap"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={onCancelDelete}
              className="h-7 rounded px-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200/70 whitespace-nowrap dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`group flex items-center justify-between gap-2 rounded-lg px-3 py-2 transition-colors duration-150 ${
            isSelected
              ? "bg-emerald-50 text-zinc-950 dark:bg-emerald-950/45 dark:text-zinc-50"
              : "text-zinc-700 hover:bg-zinc-200/60 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-50"
          }`}
        >
          <button
            type="button"
            onClick={onSelect}
            className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left focus-visible:outline-none"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-sm font-medium">{pool.name}</span>
              {pool.kind === "range" ? (
                <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-700 whitespace-nowrap shrink-0 dark:border-emerald-800/80 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Range
                </span>
              ) : null}
            </span>
            <span className="font-mono text-xs tabular-nums text-zinc-500 shrink-0 dark:text-zinc-400">
              {pool.items.length}
            </span>
          </button>

          <div className="flex items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={onStartRename}
              aria-label={`Rename ${pool.name}`}
              className="flex h-7 w-7 items-center justify-center rounded text-zinc-500 transition-colors hover:bg-zinc-200/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-700/80 dark:hover:text-zinc-50"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onRequestDelete}
              aria-label={`Delete ${pool.name}`}
              className="flex h-7 w-7 items-center justify-center rounded text-zinc-500 transition-colors hover:bg-rose-100 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </motion.li>
  );
}
