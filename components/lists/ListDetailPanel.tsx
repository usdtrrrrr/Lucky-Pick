"use client";

import { Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, useMemo, useState } from "react";
import {
  calculateTotalWeight,
  parseWeightInput,
  type ParsedBulkItem,
} from "@/lib/lists/parse-bulk-items";
import type { Pool, RangePoolConfig } from "@/types";
import { BulkPastePanel } from "./BulkPastePanel";
import { ItemRow } from "./ItemRow";
import { ListAddItemForm } from "./ListAddItemForm";
import { ListHeader } from "./ListHeader";
import { RangeDetailEditor } from "./RangeDetailEditor";

interface ListDetailPanelProps {
  pool: Pool;
  onRenamePool: (
    id: string,
    name: string,
    description?: string
  ) => Promise<Pool | null>;
  onDeletePool: (id: string) => Promise<boolean>;
  onUpdateRange: (
    id: string,
    range: RangePoolConfig
  ) => Promise<Pool | null>;
  onAddItem: (
    poolId: string,
    label: string,
    weight?: number
  ) => Promise<Pool | null>;
  onAddItemsBulk: (
    poolId: string,
    items: ParsedBulkItem[]
  ) => Promise<Pool | null>;
  onUpdateItem: (
    poolId: string,
    itemId: string,
    patch: { label?: string; weight?: number }
  ) => Promise<Pool | null>;
  onRemoveItem: (poolId: string, itemId: string) => Promise<Pool | null>;
}

export function ListDetailPanel({
  pool,
  onRenamePool,
  onDeletePool,
  onUpdateRange,
  onAddItem,
  onAddItemsBulk,
  onUpdateItem,
  onRemoveItem,
}: ListDetailPanelProps) {
  const [itemLabel, setItemLabel] = useState("");
  const [itemWeight, setItemWeight] = useState("");
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const totalWeight = useMemo(
    () => calculateTotalWeight(pool.items),
    [pool.items]
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return pool.items;
    }
    return pool.items.filter((item) =>
      item.label.toLowerCase().includes(query)
    );
  }, [pool.items, searchQuery]);

  async function handleAddSingle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!itemLabel.trim()) {
      return;
    }
    const weight = parseWeightInput(itemWeight);
    const updated = await onAddItem(pool.id, itemLabel, weight);
    if (updated) {
      setItemLabel("");
      setItemWeight("");
    }
  }

  return (
    <motion.section
      key={pool.id}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="flex min-w-0 flex-1 flex-col bg-white dark:bg-zinc-900"
    >
      <ListHeader
        pool={pool}
        totalWeight={totalWeight}
        onRenamePool={onRenamePool}
        onDeletePool={onDeletePool}
      />

      {pool.kind === "range" ? (
        <RangeDetailEditor pool={pool} onUpdateRange={onUpdateRange} />
      ) : (
        <>
          <ListAddItemForm
            itemLabel={itemLabel}
            itemWeight={itemWeight}
            showBulkPaste={showBulkPaste}
            onItemLabelChange={setItemLabel}
            onItemWeightChange={setItemWeight}
            onToggleBulkPaste={() => setShowBulkPaste((prev) => !prev)}
            onSubmit={handleAddSingle}
          />

      <AnimatePresence initial={false}>
        {showBulkPaste ? (
          <BulkPastePanel
            key="bulk-paste-panel"
            onImport={async (items) => {
              await onAddItemsBulk(pool.id, items);
            }}
            onClose={() => setShowBulkPaste(false)}
          />
        ) : null}
      </AnimatePresence>

      {pool.items.length > 0 ? (
        <div className="flex items-center justify-between gap-4 border-b border-zinc-200 px-5 py-2.5 dark:border-zinc-800">
          <div className="relative flex-1 max-w-xs">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Filter items..."
              aria-label="Filter items in list"
              className="h-8 w-full rounded-md border border-zinc-200 bg-zinc-50 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
            />
          </div>

          <div className="hidden grid-cols-[auto_auto_auto] items-center gap-4 text-xs font-medium text-zinc-500 sm:grid dark:text-zinc-400">
            <span className="w-16 text-right">Weight</span>
            <span className="w-16 text-right">Share</span>
            <span className="w-16 text-right">Actions</span>
          </div>
        </div>
      ) : null}

      <div className="flex-1">
        {pool.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              This list has no items yet
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              Add an item above with an optional weight, or paste a multi-line
              list using Bulk paste.
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              No matching items
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              No items in &ldquo;{pool.name}&rdquo; match &ldquo;{searchQuery}
              &rdquo;.
            </p>
          </div>
        ) : (
          <ul
            role="list"
            className="divide-y divide-zinc-200 dark:divide-zinc-800"
          >
            <AnimatePresence initial={false}>
              {filteredItems.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  totalWeight={totalWeight}
                  onUpdate={async (itemId, patch) => {
                    await onUpdateItem(pool.id, itemId, patch);
                  }}
                  onRemove={async (itemId) => {
                    await onRemoveItem(pool.id, itemId);
                  }}
                />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
        </>
      )}
    </motion.section>
  );
}
