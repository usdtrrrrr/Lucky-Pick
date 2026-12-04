// components/lists/ListSidebar.tsx — Arcade ink panel sidebar for roster management with chunky buttons
"use client";

import { Hash, Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { type FormEvent, useState } from "react";
import { Button, Chip } from "@/components/ui";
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
    const success = await onDelete(id);
    if (success) {
      setConfirmDeleteId(null);
      if (selectedPoolId === id) {
        const remaining = pools.filter((p) => p.id !== id);
        if (remaining.length > 0) {
          onSelect(remaining[0].id);
        }
      }
    }
  }

  return (
    <aside className="flex flex-col border-b-2 border-rose-800 bg-[#fffdfa] lg:border-b-0 lg:border-r-2 lg:border-rose-800 dark:border-rose-950 dark:bg-[#0c0d1c]">
      {/* Sidebar Header with Arcade Marquee title */}
      <div className="flex flex-col gap-3 border-b-2 border-rose-800/40 bg-rose-50/40 p-4 dark:border-rose-950 dark:bg-zinc-950/70">
        <div className="flex items-center justify-between">
          <span className="font-pixel text-xs tracking-wider text-rose-800 dark:text-amber-300 uppercase">
            ROSTER DIRECTORY
          </span>
          <Chip variant="gold" size="sm">
            {pools.length}
          </Chip>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setCreateMode((prev) => (prev === "list" ? "none" : "list"));
              setEditingId(null);
              setConfirmDeleteId(null);
            }}
            icon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            New List
          </Button>

          <Button
            variant={createMode === "range" ? "gold" : "secondary"}
            size="sm"
            onClick={() => {
              setCreateMode((prev) => (prev === "range" ? "none" : "range"));
              setEditingId(null);
              setConfirmDeleteId(null);
            }}
            icon={<Hash className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Number Range
          </Button>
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

      <div className="flex-1 overflow-y-auto p-2.5">
        {pools.length === 0 ? (
          <div className="px-3 py-8 text-center text-xs text-zinc-500 font-mono dark:text-zinc-400">
            NO ROSTERS SAVED. CLICK NEW LIST ABOVE.
          </div>
        ) : (
          <ul className="space-y-1.5" role="list">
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
