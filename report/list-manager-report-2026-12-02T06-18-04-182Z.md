# List Manager Module Report — lucky-pick

- **Report File:** `report/list-manager-report-2026-12-02T06-18-04-182Z.md`
- **Generated At (UTC):** `2026-12-02T06:18:04.194Z`

---

## 1. Literal Terminal Output of `npm run lint`

```text

> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

---

## 2. Literal Terminal Output of `npm run build`

```text

> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 47ms

  Creating an optimized production build ...
✓ Compiled successfully in 3.6s
  Running TypeScript ...
  Finished TypeScript in 5.3s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/4) ...
  Generating static pages using 1 worker (1/4) 
  Generating static pages using 1 worker (2/4) 
  Generating static pages using 1 worker (3/4) 
✓ Generating static pages using 1 worker (4/4) in 390ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
└ ○ /lists


○  (Static)  prerendered as static content
```

---

## 3. Project Folder Tree

```text
lucky-pick/
├── app/
│   ├── lists/
│   │   └── page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── lists/
│   │   ├── BulkPastePanel.tsx
│   │   ├── index.ts
│   │   ├── ItemRow.tsx
│   │   ├── ListDetailPanel.tsx
│   │   ├── ListHeader.tsx
│   │   ├── ListManager.tsx
│   │   ├── ListSidebar.tsx
│   │   └── ListSidebarItem.tsx
│   ├── AppShell.tsx
│   ├── index.ts
│   └── ThemeToggle.tsx
├── data/
│   ├── pick-history.mock.json
│   └── pools.mock.json
├── hooks/
│   ├── index.ts
│   ├── useAuth.ts
│   ├── usePools.ts
│   └── useTheme.ts
├── lib/
│   ├── auth/
│   │   ├── index.ts
│   │   └── stub-auth.ts
│   ├── lists/
│   │   ├── parse-bulk-items.ts
│   │   └── pool-item-mutations.ts
│   └── repositories/
│       ├── index.ts
│       ├── json-pick-history.repository.ts
│       ├── json-pool.repository.ts
│       ├── json-store.ts
│       └── repository.interface.ts
├── modes/
│   └── index.ts
├── report/
│   ├── init-build-report-2026-12-02T06-08-06-821Z.md
│   └── list-manager-report-2026-12-02T06-18-04-182Z.md
├── types/
│   ├── auth.ts
│   ├── domain.ts
│   └── index.ts
├── .env.example
├── .gitignore
├── bun.lock
├── eslint.config.mjs
├── metadata.json
├── next-env.d.ts
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── RULES.md
├── tsconfig.json
└── tsconfig.tsbuildinfo
```

---

## 4. Full Contents of Every New File

### `app/lists/page.tsx` (16 lines)

```tsx
import type { Metadata } from "next";
import { AppShell, ListManager } from "@/components";

export const metadata: Metadata = {
  title: "Lists — lucky-pick",
  description:
    "Create, rename, and delete pick lists, and manage weighted items individually or via bulk paste.",
};

export default function ListsPage() {
  return (
    <AppShell>
      <ListManager />
    </AppShell>
  );
}
```

### `components/ThemeToggle.tsx` (66 lines)

```tsx
"use client";

import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { useTheme } from "@/hooks";

export function ThemeToggle() {
  const { theme, setTheme, toggleTheme } = useTheme();

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("lucky-pick:theme");
      if (stored === "dark" || stored === "light") {
        setTheme(stored);
        return;
      }
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      setTheme(prefersDark ? "dark" : "light");
    } catch {
      // Ignore storage or matchMedia errors.
    }
  }, [setTheme]);

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
    >
      <span className="relative flex h-4 w-4 items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span
              key="sun"
              initial={{ opacity: 0, rotate: -30, scale: 0.85 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 30, scale: 0.85 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center justify-center"
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="moon"
              initial={{ opacity: 0, rotate: 30, scale: 0.85 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -30, scale: 0.85 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center justify-center"
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span>{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}
```

### `components/lists/BulkPastePanel.tsx` (150 lines)

```tsx
"use client";

import { motion } from "motion/react";
import { type FormEvent, useMemo, useState } from "react";
import {
  formatWeight,
  parseBulkItems,
  parseWeightInput,
  type ParsedBulkItem,
} from "@/lib/lists/parse-bulk-items";

interface BulkPastePanelProps {
  onImport: (items: ParsedBulkItem[]) => Promise<void>;
  onClose: () => void;
}

export function BulkPastePanel({ onImport, onClose }: BulkPastePanelProps) {
  const [rawText, setRawText] = useState("");
  const [defaultWeightRaw, setDefaultWeightRaw] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const defaultWeight = useMemo(
    () => parseWeightInput(defaultWeightRaw),
    [defaultWeightRaw]
  );

  const parsed = useMemo(
    () => parseBulkItems(rawText, defaultWeight),
    [rawText, defaultWeight]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (parsed.items.length === 0 || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    await onImport(parsed.items);
    setIsSubmitting(false);
    setRawText("");
    setDefaultWeightRaw("");
    onClose();
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      onSubmit={handleSubmit}
      className="space-y-3 border-b border-zinc-200 bg-zinc-50/80 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/60"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <label
          htmlFor="bulk-paste-input"
          className="text-xs font-medium text-zinc-900 dark:text-zinc-100"
        >
          Bulk paste items (one per line)
        </label>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Optional weight per line via comma, pipe, or tab (e.g.{" "}
          <code className="font-mono text-zinc-700 dark:text-zinc-300">
            Ramen, 3
          </code>
          )
        </span>
      </div>

      <textarea
        id="bulk-paste-input"
        rows={5}
        value={rawText}
        onChange={(event) => setRawText(event.target.value)}
        placeholder={"Option A\nOption B, 2\nOption C | 1.5"}
        className="w-full resize-y rounded-lg border border-zinc-300 bg-white px-3 py-2.5 font-mono text-xs leading-relaxed text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
          <label className="inline-flex items-center gap-2">
            <span className="whitespace-nowrap">Default weight</span>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              min="0.01"
              value={defaultWeightRaw}
              onChange={(event) => setDefaultWeightRaw(event.target.value)}
              placeholder="1"
              aria-label="Default weight for lines without explicit weight"
              className="h-8 w-20 rounded-md border border-zinc-300 bg-white px-2.5 font-mono text-xs tabular-nums text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
            />
          </label>

          <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
            ·
          </span>

          <span className="font-mono tabular-nums">
            {parsed.items.length}{" "}
            {parsed.items.length === 1 ? "item" : "items"} parsed
          </span>

          {parsed.items.length > 0 ? (
            <>
              <span
                aria-hidden="true"
                className="text-zinc-300 dark:text-zinc-700"
              >
                ·
              </span>
              <span className="truncate max-w-xs text-zinc-500 dark:text-zinc-400">
                Preview:{" "}
                {parsed.items
                  .slice(0, 3)
                  .map((entry) =>
                    entry.weight !== undefined
                      ? `${entry.label} (${formatWeight(entry.weight)})`
                      : entry.label
                  )
                  .join(", ")}
                {parsed.items.length > 3 ? ", …" : ""}
              </span>
            </>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg px-3.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-zinc-950 whitespace-nowrap shrink-0 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={parsed.items.length === 0 || isSubmitting}
            className="h-9 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            Add {parsed.items.length > 0 ? parsed.items.length : ""}{" "}
            {parsed.items.length === 1 ? "item" : "items"}
          </button>
        </div>
      </div>
    </motion.form>
  );
}
```

### `components/lists/ItemRow.tsx` (180 lines)

```tsx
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
```

### `components/lists/ListDetailPanel.tsx` (232 lines)

```tsx
"use client";

import { ClipboardPaste, Plus, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, useMemo, useState } from "react";
import {
  calculateTotalWeight,
  parseWeightInput,
  type ParsedBulkItem,
} from "@/lib/lists/parse-bulk-items";
import type { Pool } from "@/types";
import { BulkPastePanel } from "./BulkPastePanel";
import { ItemRow } from "./ItemRow";
import { ListHeader } from "./ListHeader";

interface ListDetailPanelProps {
  pool: Pool;
  onRenamePool: (
    id: string,
    name: string,
    description?: string
  ) => Promise<Pool | null>;
  onDeletePool: (id: string) => Promise<boolean>;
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

      <form
        onSubmit={handleAddSingle}
        className="flex flex-col gap-2.5 border-b border-zinc-200 px-5 py-3.5 sm:flex-row sm:items-center dark:border-zinc-800"
      >
        <input
          type="text"
          value={itemLabel}
          onChange={(event) => setItemLabel(event.target.value)}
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
            onChange={(event) => setItemWeight(event.target.value)}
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
            onClick={() => setShowBulkPaste((prev) => !prev)}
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
    </motion.section>
  );
}
```

### `components/lists/ListHeader.tsx` (181 lines)

```tsx
"use client";

import { Check, Pencil, Trash2, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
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
            <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {pool.name}
            </h2>
            {pool.description ? (
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {pool.description}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-mono tabular-nums">
                {pool.items.length}{" "}
                {pool.items.length === 1 ? "item" : "items"}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Total weight {formatWeight(totalWeight)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isConfirmingDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  Delete this list?
                </span>
                <button
                  type="button"
                  onClick={() => void onDeletePool(pool.id)}
                  className="h-8 rounded-md bg-rose-600 px-3 text-xs font-medium text-white hover:bg-rose-700 whitespace-nowrap"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(false)}
                  className="h-8 rounded-md border border-zinc-200 px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-100 whitespace-nowrap dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMetaName(pool.name);
                    setMetaDescription(pool.description ?? "");
                    setIsEditingMeta(true);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Rename</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-rose-600 transition-colors hover:border-rose-200 hover:bg-rose-50 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-900 dark:text-rose-400 dark:hover:border-rose-900/60 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
```

### `components/lists/ListManager.tsx` (170 lines)

```tsx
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
              onRename={(id, name) => renamePool(id, name)}
              onDelete={deletePool}
            />

            {activePool ? (
              <ListDetailPanel
                key={activePool.id}
                pool={activePool}
                onRenamePool={renamePool}
                onDeletePool={deletePool}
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
```

### `components/lists/ListSidebar.tsx` (213 lines)

```tsx
"use client";

import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, useState } from "react";
import type { Pool } from "@/types";
import { ListSidebarItem } from "./ListSidebarItem";

interface ListSidebarProps {
  pools: Pool[];
  selectedPoolId: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string, description?: string) => Promise<Pool | null>;
  onRename: (id: string, name: string) => Promise<Pool | null>;
  onDelete: (id: string) => Promise<boolean>;
}

export function ListSidebar({
  pools,
  selectedPoolId,
  onSelect,
  onCreate,
  onRename,
  onDelete,
}: ListSidebarProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newName.trim() || isSubmittingCreate) {
      return;
    }

    setIsSubmittingCreate(true);
    const created = await onCreate(newName, newDescription);
    setIsSubmittingCreate(false);

    if (created) {
      setNewName("");
      setNewDescription("");
      setIsCreating(false);
      onSelect(created.id);
    }
  }

  async function submitRename(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    if (!editingName.trim()) {
      return;
    }
    const updated = await onRename(id, editingName);
    if (updated) {
      setEditingId(null);
      setEditingName("");
    }
  }

  async function handleConfirmDelete(id: string) {
    const deleted = await onDelete(id);
    if (deleted) {
      setConfirmDeleteId(null);
    }
  }

  return (
    <aside className="flex flex-col border-b border-zinc-200 bg-zinc-50/70 lg:border-b-0 lg:border-r dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3.5 dark:border-zinc-800">
        <div className="flex items-baseline gap-2 min-w-0">
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Lists
          </h2>
          <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {pools.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsCreating((prev) => !prev);
            setEditingId(null);
            setConfirmDeleteId(null);
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-600 px-2.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400 dark:focus-visible:outline-emerald-400"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New list</span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isCreating ? (
          <motion.form
            key="create-list-form"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleCreateSubmit}
            className="space-y-2.5 border-b border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="new-list-name"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                List name
              </label>
              <input
                id="new-list-name"
                type="text"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setIsCreating(false);
                  }
                }}
                placeholder="e.g. Friday Lunch Spots"
                autoFocus
                required
                className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="new-list-desc"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Description (optional)
              </label>
              <input
                id="new-list-desc"
                type="text"
                value={newDescription}
                onChange={(event) => setNewDescription(event.target.value)}
                placeholder="Short note about this pool"
                className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setNewName("");
                  setNewDescription("");
                }}
                className="h-8 rounded-md px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 whitespace-nowrap shrink-0 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newName.trim() || isSubmittingCreate}
                className="h-8 rounded-md bg-emerald-600 px-3 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
              >
                Create
              </button>
            </div>
          </motion.form>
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
```

### `components/lists/ListSidebarItem.tsx` (144 lines)

```tsx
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
            className="flex min-w-0 flex-1 items-baseline justify-between gap-2 text-left focus-visible:outline-none"
          >
            <span className="truncate text-sm font-medium">{pool.name}</span>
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
```

### `components/lists/index.ts` (7 lines)

```ts
export { BulkPastePanel } from "./BulkPastePanel";
export { ItemRow } from "./ItemRow";
export { ListDetailPanel } from "./ListDetailPanel";
export { ListHeader } from "./ListHeader";
export { ListManager } from "./ListManager";
export { ListSidebar } from "./ListSidebar";
export { ListSidebarItem } from "./ListSidebarItem";
```

### `hooks/usePools.ts` (268 lines)

```ts
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  applyItemPatch,
  buildNewPoolItems,
  type PoolItemDraft,
  type PoolItemPatch,
} from "@/lib/lists/pool-item-mutations";
import { getRepositories } from "@/lib/repositories";
import type { Pool, PoolItem } from "@/types";
import { useAuth } from "./useAuth";

export type { PoolItemDraft, PoolItemPatch };

export interface UsePoolsResult {
  pools: Pool[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createPool: (name: string, description?: string) => Promise<Pool | null>;
  renamePool: (
    id: string,
    name: string,
    description?: string
  ) => Promise<Pool | null>;
  deletePool: (id: string) => Promise<boolean>;
  addItem: (
    poolId: string,
    label: string,
    weight?: number
  ) => Promise<Pool | null>;
  addItemsBulk: (
    poolId: string,
    drafts: PoolItemDraft[]
  ) => Promise<Pool | null>;
  updateItem: (
    poolId: string,
    itemId: string,
    patch: PoolItemPatch
  ) => Promise<Pool | null>;
  removeItem: (poolId: string, itemId: string) => Promise<Pool | null>;
}

const DEFAULT_OWNER_ID = "stub-user-001";

export function usePools(): UsePoolsResult {
  const { user } = useAuth();
  const ownerId = user?.id ?? DEFAULT_OWNER_ID;
  const [pools, setPools] = useState<Pool[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const poolsRef = useRef<Pool[]>([]);

  useEffect(() => {
    poolsRef.current = pools;
  }, [pools]);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const loaded = await getRepositories().pools.findAll();
      setPools(loaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load lists.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitialPools() {
      try {
        const loaded = await getRepositories().pools.findAll();
        if (active) {
          setPools(loaded);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load lists."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadInitialPools();
    return () => {
      active = false;
    };
  }, []);

  const createPool = useCallback(
    async (name: string, description?: string): Promise<Pool | null> => {
      const trimmedName = name.trim();
      if (!trimmedName) {
        return null;
      }

      try {
        setError(null);
        const created = await getRepositories().pools.create({
          ownerId,
          name: trimmedName,
          description: description?.trim() || undefined,
          items: [],
        });
        setPools((prev) => [...prev, created]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create list.");
        return null;
      }
    },
    [ownerId]
  );

  const renamePool = useCallback(
    async (
      id: string,
      name: string,
      description?: string
    ): Promise<Pool | null> => {
      const trimmedName = name.trim();
      if (!trimmedName) {
        return null;
      }

      try {
        setError(null);
        const updated = await getRepositories().pools.update(id, {
          name: trimmedName,
          ...(description !== undefined
            ? { description: description.trim() || undefined }
            : {}),
        });
        if (!updated) {
          return null;
        }
        setPools((prev) => prev.map((pool) => (pool.id === id ? updated : pool)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to rename list.");
        return null;
      }
    },
    []
  );

  const deletePool = useCallback(async (id: string): Promise<boolean> => {
    try {
      setError(null);
      const deleted = await getRepositories().pools.delete(id);
      if (deleted) {
        setPools((prev) => prev.filter((pool) => pool.id !== id));
      }
      return deleted;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete list.");
      return false;
    }
  }, []);

  const persistPoolItems = useCallback(
    async (poolId: string, nextItems: PoolItem[]): Promise<Pool | null> => {
      try {
        setError(null);
        const updated = await getRepositories().pools.update(poolId, {
          items: nextItems,
        });
        if (!updated) {
          return null;
        }
        setPools((prev) =>
          prev.map((pool) => (pool.id === poolId ? updated : pool))
        );
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to update items.");
        return null;
      }
    },
    []
  );

  const addItemsBulk = useCallback(
    async (poolId: string, drafts: PoolItemDraft[]): Promise<Pool | null> => {
      const target = poolsRef.current.find((pool) => pool.id === poolId);
      if (!target) {
        return null;
      }

      const newItems = buildNewPoolItems(drafts);
      if (newItems.length === 0) {
        return target;
      }

      return persistPoolItems(poolId, [...target.items, ...newItems]);
    },
    [persistPoolItems]
  );

  const addItem = useCallback(
    async (
      poolId: string,
      label: string,
      weight?: number
    ): Promise<Pool | null> => {
      return addItemsBulk(poolId, [{ label, weight }]);
    },
    [addItemsBulk]
  );

  const updateItem = useCallback(
    async (
      poolId: string,
      itemId: string,
      patch: PoolItemPatch
    ): Promise<Pool | null> => {
      const target = poolsRef.current.find((pool) => pool.id === poolId);
      if (!target) {
        return null;
      }

      return persistPoolItems(
        poolId,
        applyItemPatch(target.items, itemId, patch)
      );
    },
    [persistPoolItems]
  );

  const removeItem = useCallback(
    async (poolId: string, itemId: string): Promise<Pool | null> => {
      const target = poolsRef.current.find((pool) => pool.id === poolId);
      if (!target) {
        return null;
      }

      return persistPoolItems(
        poolId,
        target.items.filter((item) => item.id !== itemId)
      );
    },
    [persistPoolItems]
  );

  return {
    pools,
    isLoading,
    error,
    refresh,
    createPool,
    renamePool,
    deletePool,
    addItem,
    addItemsBulk,
    updateItem,
    removeItem,
  };
}
```

### `hooks/useTheme.ts` (91 lines)

```ts
"use client";

import { useCallback, useSyncExternalStore } from "react";

export type ThemeMode = "light" | "dark";

export interface UseThemeResult {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

const THEME_STORAGE_KEY = "lucky-pick:theme";
const THEME_CHANGE_EVENT = "lucky-pick:theme-change";

function applyThemeToDom(theme: ThemeMode): void {
  if (typeof document === "undefined") {
    return;
  }

  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

function readClientTheme(): ThemeMode {
  if (typeof document === "undefined") {
    return "light";
  }

  if (document.documentElement.classList.contains("dark")) {
    return "dark";
  }

  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "dark" || stored === "light") {
      return stored;
    }
  } catch {
    // Ignore storage read errors.
  }

  return "light";
}

function subscribeTheme(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) {
      const next: ThemeMode = event.newValue === "dark" ? "dark" : "light";
      applyThemeToDom(next);
      onStoreChange();
    }
  };

  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export function useTheme(): UseThemeResult {
  const theme = useSyncExternalStore<ThemeMode>(
    subscribeTheme,
    readClientTheme,
    () => "light"
  );

  const setTheme = useCallback((next: ThemeMode) => {
    applyThemeToDom(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors.
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  const toggleTheme = useCallback(() => {
    const current = readClientTheme();
    setTheme(current === "dark" ? "light" : "dark");
  }, [setTheme]);

  return { theme, setTheme, toggleTheme };
}
```

### `lib/lists/parse-bulk-items.ts` (84 lines)

```ts
import type { PoolItem } from "@/types";

export interface ParsedBulkItem {
  label: string;
  weight?: number;
}

export interface BulkParseResult {
  items: ParsedBulkItem[];
  skippedLines: number;
}

const WEIGHT_LINE_PATTERN = /^(.*?)\s*(?:,|\||\t)\s*(\d+(?:\.\d+)?)\s*$/;

export function parseWeightInput(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return undefined;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }

  return Math.round(parsed * 100) / 100;
}

export function parseBulkItems(
  rawText: string,
  defaultWeight?: number
): BulkParseResult {
  const lines = rawText.split(/\r?\n/);
  const items: ParsedBulkItem[] = [];
  let skippedLines = 0;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      continue;
    }

    const match = WEIGHT_LINE_PATTERN.exec(trimmed);
    if (match) {
      const label = match[1].trim();
      const parsedWeight = parseWeightInput(match[2]);
      if (!label) {
        skippedLines += 1;
        continue;
      }

      items.push(
        parsedWeight !== undefined
          ? { label, weight: parsedWeight }
          : { label, weight: defaultWeight }
      );
      continue;
    }

    items.push(
      defaultWeight !== undefined
        ? { label: trimmed, weight: defaultWeight }
        : { label: trimmed }
    );
  }

  return { items, skippedLines };
}

export function getEffectiveWeight(item: PoolItem): number {
  if (typeof item.weight === "number" && Number.isFinite(item.weight) && item.weight > 0) {
    return item.weight;
  }
  return 1;
}

export function calculateTotalWeight(items: PoolItem[]): number {
  const total = items.reduce((sum, item) => sum + getEffectiveWeight(item), 0);
  return Math.round(total * 100) / 100;
}

export function formatWeight(weight: number): string {
  return Number.isInteger(weight) ? String(weight) : weight.toFixed(2).replace(/\.?0+$/, "");
}
```

### `lib/lists/pool-item-mutations.ts` (73 lines)

```ts
import type { PoolItem } from "@/types";

export interface PoolItemDraft {
  label: string;
  weight?: number;
}

export interface PoolItemPatch {
  label?: string;
  weight?: number;
}

function createItemId(): string {
  const randomPart = Math.random().toString(36).slice(2, 9);
  return `item_${Date.now().toString(36)}_${randomPart}`;
}

export function normalizeOptionalWeight(weight?: number): number | undefined {
  if (typeof weight !== "number" || !Number.isFinite(weight) || weight <= 0) {
    return undefined;
  }
  return Math.round(weight * 100) / 100;
}

export function buildNewPoolItems(drafts: PoolItemDraft[]): PoolItem[] {
  const created: PoolItem[] = [];

  for (const draft of drafts) {
    const label = draft.label.trim();
    if (!label) {
      continue;
    }

    const weight = normalizeOptionalWeight(draft.weight);
    created.push({
      id: createItemId(),
      label,
      ...(weight !== undefined ? { weight } : {}),
    });
  }

  return created;
}

export function applyItemPatch(
  items: PoolItem[],
  itemId: string,
  patch: PoolItemPatch
): PoolItem[] {
  return items.map((item) => {
    if (item.id !== itemId) {
      return item;
    }

    const nextLabel =
      patch.label !== undefined ? patch.label.trim() : item.label;
    if (!nextLabel) {
      return item;
    }

    const hasWeightKey = Object.prototype.hasOwnProperty.call(patch, "weight");
    const nextWeight = hasWeightKey
      ? normalizeOptionalWeight(patch.weight)
      : item.weight;

    return {
      id: item.id,
      label: nextLabel,
      ...(nextWeight !== undefined ? { weight: nextWeight } : {}),
      ...(item.metadata ? { metadata: item.metadata } : {}),
    };
  });
}
```
