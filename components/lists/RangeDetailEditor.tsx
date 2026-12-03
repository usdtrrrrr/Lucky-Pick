"use client";

import { Check, Lock } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import {
  parseExcludedNumbersInput,
  previewRangePool,
} from "@/lib/lists/range-pool";
import type { Pool, RangePoolConfig } from "@/types";

interface RangeDetailEditorProps {
  pool: Pool;
  onUpdateRange: (
    id: string,
    range: RangePoolConfig
  ) => Promise<Pool | null>;
}

const PREVIEW_LIMIT = 72;

function parseStrictInt(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  return Number.isSafeInteger(value) ? value : null;
}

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

  const evaluation = useMemo(() => {
    const min = parseStrictInt(minInput);
    const max = parseStrictInt(maxInput);
    const step = parseStrictInt(stepInput);
    const padWidth = padInput.trim() === "" ? 0 : parseStrictInt(padInput);
    const { numbers: excludedNumbers, invalidTokens } =
      parseExcludedNumbersInput(excludedInput);

    if (min === null || max === null || step === null || padWidth === null) {
      return {
        config: null,
        error: "Min, max, step, and zero-pad width must be valid integers.",
        count: 0,
        sampleLabels: [] as string[],
        lastLabel: null as string | null,
      };
    }

    if (invalidTokens.length > 0) {
      return {
        config: null,
        error: `Invalid excluded integer: ${invalidTokens[0]}`,
        count: 0,
        sampleLabels: [] as string[],
        lastLabel: null as string | null,
      };
    }

    const config: RangePoolConfig = {
      min,
      max,
      step,
      ...(excludedNumbers.length > 0 ? { excludedNumbers } : {}),
      ...(padWidth > 0 ? { padWidth } : {}),
    };
    const preview = previewRangePool(config, 6);
    return {
      config: preview.valid ? config : null,
      error: preview.error,
      count: preview.count,
      sampleLabels: preview.sampleLabels,
      lastLabel: preview.lastLabel,
    };
  }, [excludedInput, maxInput, minInput, padInput, stepInput]);

  const hasChanges = useMemo(() => {
    if (!evaluation.config || !pool.range) return false;
    const prev = pool.range;
    const next = evaluation.config;
    return (
      prev.min !== next.min ||
      prev.max !== next.max ||
      prev.step !== next.step ||
      (prev.padWidth ?? 0) !== (next.padWidth ?? 0) ||
      JSON.stringify(prev.excludedNumbers ?? []) !==
        JSON.stringify(next.excludedNumbers ?? [])
    );
  }, [evaluation.config, pool.range]);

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
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <label
              htmlFor="range-edit-min"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Minimum
            </label>
            <input
              id="range-edit-min"
              type="number"
              step={1}
              value={minInput}
              onChange={(event) => setMinInput(event.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 font-mono text-sm tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400"
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="range-edit-max"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Maximum
            </label>
            <input
              id="range-edit-max"
              type="number"
              step={1}
              value={maxInput}
              onChange={(event) => setMaxInput(event.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 font-mono text-sm tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400"
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="range-edit-step"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Step
            </label>
            <input
              id="range-edit-step"
              type="number"
              min={1}
              step={1}
              value={stepInput}
              onChange={(event) => setStepInput(event.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 font-mono text-sm tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400"
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="range-edit-pad"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Zero-pad width
            </label>
            <input
              id="range-edit-pad"
              type="number"
              min={0}
              max={12}
              step={1}
              value={padInput}
              onChange={(event) => setPadInput(event.target.value)}
              className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 font-mono text-sm tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="range-edit-excluded"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Excluded numbers (comma or space separated)
          </label>
          <input
            id="range-edit-excluded"
            type="text"
            value={excludedInput}
            onChange={(event) => setExcludedInput(event.target.value)}
            placeholder="e.g. 4, 13, 42"
            className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 font-mono text-sm text-zinc-950 placeholder:font-sans placeholder:text-xs placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
          />
        </div>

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
            <span>
              Generated values are parameter-driven and cannot be edited one by one.
            </span>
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
            {pool.items.length.toLocaleString()} values ({hiddenCount.toLocaleString()}{" "}
            more).
          </p>
        ) : null}
      </div>
    </div>
  );
}
