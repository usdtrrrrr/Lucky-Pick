"use client";

import { Hash, Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { type FormEvent, useState } from "react";
import type { Pool, RangePoolConfig } from "@/types";
import { ListSidebarItem } from "./ListSidebarItem";
import { NewListForm } from "./NewListForm";
import { NewRangeForm } from "./NewRangeForm";

interface ListSidebarProps {
  pools: Pool[];
  selectedPoolId: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string, description?: string) => Promise<Pool | null>;
  onCreateRange: (
    name: string,
    range: RangePoolConfig,
    description?: string
  ) => Promise<Pool | null>;
  onRename: (id: string, name: string) => Promise<Pool | null>;
  onDelete: (id: string) => Promise<boolean>;
}

export function ListSidebar({
  pools,
  selectedPoolId,
  onSelect,
  onCreate,
  onCreateRange,
  onRename,
  onDelete,
}: ListSidebarProps) {
  const [createMode, setCreateMode] = useState<"none" | "list" | "range">("none");
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newName.trim() || isSubmittingCreate) return;
    setIsSubmittingCreate(true);
    const created = await onCreate(newName, newDescription);
    setIsSubmittingCreate(false);
    if (created) {
      setNewName("");
      setNewDescription("");
      setCreateMode("none");
      onSelect(created.id);
    }
  }

  async function submitRename(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    if (!editingName.trim()) return;
    const updated = await onRename(id, editingName);
    if (updated) {
      setEditingId(null);
      setEditingName("");
    }
  }

  async function handleConfirmDelete(id: string) {
    const deleted = await onDelete(id);
    if (deleted) setConfirmDeleteId(null);
  }

  return (
    <aside className="flex flex-col border-b border-zinc-200 bg-zinc-50/70 lg:border-b-0 lg:border-r dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="space-y-2.5 border-b border-zinc-200 px-4 py-3.5 dark:border-zinc-800">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Lists
          </h2>
          <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {pools.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCreateMode((prev) => (prev === "list" ? "none" : "list"));
              setEditingId(null);
              setConfirmDeleteId(null);
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New list</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCreateMode((prev) => (prev === "range" ? "none" : "range"));
              setEditingId(null);
              setConfirmDeleteId(null);
            }}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
              createMode === "range"
                ? "border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            }`}
          >
            <Hash className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New number range</span>
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {createMode === "list" ? (
          <NewListForm
            name={newName}
            description={newDescription}
            isSubmitting={isSubmittingCreate}
            onNameChange={setNewName}
            onDescriptionChange={setNewDescription}
            onCancel={() => {
              setCreateMode("none");
              setNewName("");
              setNewDescription("");
            }}
            onSubmit={handleCreateSubmit}
          />
        ) : createMode === "range" ? (
          <NewRangeForm
            onCreateRange={onCreateRange}
            onCreated={(created) => {
              setCreateMode("none");
              onSelect(created.id);
            }}
            onCancel={() => setCreateMode("none")}
          />
        ) : null}
      </AnimatePresence>

      <div className="flex-1 overflow-y-auto p-2">
        {pools.length === 0 ? (
          <div className="px-3 py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
            No lists yet. Create one to start adding items.
          </div>
        ) : (
          <ul className="space-y-1" role="list">
            <AnimatePresence initial={false}>
              {pools.map((pool) => (
                <ListSidebarItem
                  key={pool.id}
                  pool={pool}
                  isSelected={pool.id === selectedPoolId}
                  isEditing={editingId === pool.id}
                  editingName={editingName}
                  isConfirmingDelete={confirmDeleteId === pool.id}
                  onSelect={() => onSelect(pool.id)}
                  onStartRename={() => {
                    setConfirmDeleteId(null);
                    setEditingId(pool.id);
                    setEditingName(pool.name);
                  }}
                  onEditingNameChange={setEditingName}
                  onSubmitRename={(event) => void submitRename(event, pool.id)}
                  onCancelRename={() => setEditingId(null)}
                  onRequestDelete={() => {
                    setEditingId(null);
                    setConfirmDeleteId(pool.id);
                  }}
                  onConfirmDelete={() => void handleConfirmDelete(pool.id)}
                  onCancelDelete={() => setConfirmDeleteId(null)}
                />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </aside>
  );
}
