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
