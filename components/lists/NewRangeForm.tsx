"use client";

import { Hash } from "lucide-react";
import { motion } from "motion/react";
import { type FormEvent, useMemo, useState } from "react";
import { evaluateRangeFormDraft } from "@/lib/lists/range-pool-preview";
import type { Pool, RangePoolConfig } from "@/types";
import { RangeParametersFields } from "./RangeParametersFields";

interface NewRangeFormProps {
  onCreateRange: (
    name: string,
    range: RangePoolConfig,
    description?: string
  ) => Promise<Pool | null>;
  onCreated: (pool: Pool) => void;
  onCancel: () => void;
}

export function NewRangeForm({
  onCreateRange,
  onCreated,
  onCancel,
}: NewRangeFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [minInput, setMinInput] = useState("1");
  const [maxInput, setMaxInput] = useState("50");
  const [stepInput, setStepInput] = useState("1");
  const [padInput, setPadInput] = useState("0");
  const [excludedInput, setExcludedInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const draftEvaluation = useMemo(
    () =>
      evaluateRangeFormDraft(
        { minInput, maxInput, stepInput, padInput, excludedInput },
        5
      ),
    [excludedInput, maxInput, minInput, padInput, stepInput]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !draftEvaluation.config || isSubmitting) return;
    setIsSubmitting(true);
    const created = await onCreateRange(name, draftEvaluation.config, description);
    setIsSubmitting(false);
    if (created) onCreated(created);
  }

  return (
    <motion.form
      key="create-range-form"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      onSubmit={handleSubmit}
      className="space-y-3 border-b border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
        <Hash className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
        <span>New number range</span>
      </div>

      <div className="space-y-1">
        <label htmlFor="new-range-name" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Range name
        </label>
        <input
          id="new-range-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Raffle Tickets"
          autoFocus
          required
          className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="new-range-desc" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Description (optional)
        </label>
        <input
          id="new-range-desc"
          type="text"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Optional note"
          className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
        />
      </div>

      <RangeParametersFields
        idPrefix="new-range"
        variant="compact"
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

      <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950">
        {draftEvaluation.error ? (
          <p className="font-medium text-rose-600 dark:text-rose-400">{draftEvaluation.error}</p>
        ) : (
          <div className="space-y-1">
            <p className="font-mono font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
              {draftEvaluation.count.toLocaleString()} values
            </p>
            <p className="truncate font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
              {draftEvaluation.sampleLabels.join(", ")}
              {draftEvaluation.lastLabel ? ` … ${draftEvaluation.lastLabel}` : ""}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-0.5">
        <button
          type="button"
          onClick={onCancel}
          className="h-8 rounded-md px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 whitespace-nowrap shrink-0 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!name.trim() || !draftEvaluation.config || isSubmitting}
          className="h-8 rounded-md bg-emerald-600 px-3 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 dark:bg-emerald-500 dark:text-zinc-950 dark:hover:bg-emerald-400"
        >
          Create range
        </button>
      </div>
    </motion.form>
  );
}
