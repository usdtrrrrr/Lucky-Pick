"use client";

import { Check, Lock } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import {
  evaluateRangeFormDraft,
  hasRangeConfigChanges,
} from "@/lib/lists/range-pool-preview";
import type { Pool, RangePoolConfig } from "@/types";
import { RangeParametersFields } from "./RangeParametersFields";

interface RangeDetailEditorProps {
  pool: Pool;
  onUpdateRange: (
    id: string,
    range: RangePoolConfig
  ) => Promise<Pool | null>;
}

const PREVIEW_LIMIT = 72;

export function RangeDetailEditor({
  pool,
  onUpdateRange,
}: RangeDetailEditorProps) {
  const initial = pool.range ?? { min: 1, max: 10, step: 1 };
  const [minInput, setMinInput] = useState(String(initial.min));
  const [maxInput, setMaxInput] = useState(String(initial.max));
  const [stepInput, setStepInput] = useState(String(initial.step));
  const [padInput, setPadInput] = useState(String(initial.padWidth ?? 0));
  const [excludedInput, setExcludedInput] = useState(
    (initial.excludedNumbers ?? []).join(", ")
  );
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const evaluation = useMemo(
    () =>
      evaluateRangeFormDraft(
        { minInput, maxInput, stepInput, padInput, excludedInput },
        6
      ),
    [excludedInput, maxInput, minInput, padInput, stepInput]
  );

  const hasChanges = useMemo(
    () => hasRangeConfigChanges(pool.range, evaluation.config),
    [evaluation.config, pool.range]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!evaluation.config || isSaving || !hasChanges) return;
    setIsSaving(true);
    const updated = await onUpdateRange(pool.id, evaluation.config);
    setIsSaving(false);
    if (updated) {
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
    }
  }

  const visibleItems = pool.items.slice(0, PREVIEW_LIMIT);
  const hiddenCount = Math.max(0, pool.items.length - visibleItems.length);

  return (
    <div className="flex flex-1 flex-col">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800"
      >
        <RangeParametersFields
          idPrefix="range-edit"
          variant="wide"
          minInput={minInput}
          maxInput={maxInput}
          stepInput={stepInput}
          padInput={padInput}
          excludedInput={excludedInput}
          onMinChange={setMinInput}
          onMaxChange={setMaxInput}
          onStepChange={setStepInput}
          onPadChange={setPadInput}
          onExcludedChange={setExcludedInput}
        />

        <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-950">
          {evaluation.error ? (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {evaluation.error}
            </p>
          ) : (
            <div className="min-w-0 space-y-0.5 text-xs">
              <p className="font-mono font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                Preview: {evaluation.count.toLocaleString()} values
              </p>
              <p className="truncate font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                {evaluation.sampleLabels.join(", ")}
                {evaluation.lastLabel ? ` … ${evaluation.lastLabel}` : ""}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={!evaluation.config || !hasChanges || isSaving}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{savedNotice ? "Saved" : "Save parameters"}</span>
          </button>
        </div>
      </form>

      <div className="flex flex-1 flex-col gap-3 px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Generated values are parameter-driven and cannot be edited one by one.</span>
          </div>
          <span className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            {pool.items.length.toLocaleString()} total
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-8">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className="rounded border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-center font-mono text-xs tabular-nums text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
            >
              {item.label}
            </div>
          ))}
        </div>

        {hiddenCount > 0 ? (
          <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
            Showing first {visibleItems.length} of{" "}
            {pool.items.length.toLocaleString()} values ({hiddenCount.toLocaleString()} more).
          </p>
        ) : null}
      </div>
    </div>
  );
}
