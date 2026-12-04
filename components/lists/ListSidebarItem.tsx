"use client";

import { Check, Pencil, Trash2, X } from "lucide-react";
import { motion } from "motion/react";
import { type FormEvent } from "react";
import { Chip } from "@/components/ui/Chip";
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
          className="flex items-center gap-1.5 rounded-xl border-2 border-amber-500 bg-white px-2.5 py-1.5 shadow-sm dark:border-amber-400 dark:bg-zinc-950"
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
            className="h-7 min-w-0 flex-1 bg-transparent px-1 font-display text-sm font-bold text-zinc-950 focus:outline-none dark:text-zinc-50"
          />
          <button
            type="submit"
            aria-label="Save list name"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-amber-600 transition-colors hover:bg-amber-100 dark:text-amber-400 dark:hover:bg-amber-950/60"
          >
            <Check className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onCancelRename}
            aria-label="Cancel rename"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </form>
      ) : isConfirmingDelete ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-rose-800 bg-rose-50 px-3 py-2 shadow-xs dark:bg-rose-950/50">
          <span className="truncate text-xs font-bold text-rose-800 dark:text-rose-200">
            Delete &ldquo;{pool.name}&rdquo;?
          </span>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onConfirmDelete}
              className="h-7 rounded-lg bg-rose-700 px-2.5 text-xs font-bold text-white shadow-xs hover:bg-rose-800 whitespace-nowrap active:translate-y-0.5"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={onCancelDelete}
              className="h-7 rounded-lg border border-zinc-300 px-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 whitespace-nowrap dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`group flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 transition-all duration-100 select-none ${
            isSelected
              ? "border-amber-500 bg-gradient-to-r from-amber-100/80 via-white to-amber-50/60 shadow-xs dark:border-amber-400 dark:from-amber-950/40 dark:via-[#161834] dark:to-[#0f1124]"
              : "border-transparent text-zinc-700 hover:border-rose-200 hover:bg-rose-50/50 dark:text-zinc-300 dark:hover:border-zinc-800 dark:hover:bg-zinc-900/60"
          }`}
        >
          <button
            type="button"
            onClick={onSelect}
            className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left focus-visible:outline-none"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="truncate font-display text-sm font-bold text-zinc-900 dark:text-zinc-50">
                {pool.name}
              </span>
              {pool.kind === "range" && (
                <Chip variant="ticket" size="sm">
                  Range
                </Chip>
              )}
            </span>
            <Chip variant={isSelected ? "gold" : "default"} size="sm">
              {pool.items.length}
            </Chip>
          </button>

          <div className="flex items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              type="button"
              onClick={onStartRename}
              aria-label={`Rename ${pool.name}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-rose-100 hover:text-rose-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onRequestDelete}
              aria-label={`Delete ${pool.name}`}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-rose-100 hover:text-rose-700 dark:text-zinc-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </motion.li>
  );
}
