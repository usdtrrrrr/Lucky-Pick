"use client";

interface RangeParametersFieldsProps {
  idPrefix: string;
  variant: "compact" | "wide";
  minInput: string;
  maxInput: string;
  stepInput: string;
  padInput: string;
  excludedInput: string;
  onMinChange: (value: string) => void;
  onMaxChange: (value: string) => void;
  onStepChange: (value: string) => void;
  onPadChange: (value: string) => void;
  onExcludedChange: (value: string) => void;
}

export function RangeParametersFields({
  idPrefix,
  variant,
  minInput,
  maxInput,
  stepInput,
  padInput,
  excludedInput,
  onMinChange,
  onMaxChange,
  onStepChange,
  onPadChange,
  onExcludedChange,
}: RangeParametersFieldsProps) {
  const isWide = variant === "wide";
  const gridClass = isWide ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-4" : "grid grid-cols-2 gap-2";
  const numInputClass = isWide
    ? "h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 font-mono text-sm tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400"
    : "h-8 w-full rounded-md border border-zinc-300 bg-white px-2.5 font-mono text-xs tabular-nums text-zinc-950 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-emerald-400";
  const exclInputClass = isWide
    ? "h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 font-mono text-sm text-zinc-950 placeholder:font-sans placeholder:text-xs placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400"
    : "h-8 w-full rounded-md border border-zinc-300 bg-white px-2.5 font-mono text-xs text-zinc-950 placeholder:font-sans placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400";

  return (
    <>
      <div className={gridClass}>
        <div className="space-y-1">
          <label htmlFor={`${idPrefix}-min`} className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {isWide ? "Minimum" : "Min"}
          </label>
          <input id={`${idPrefix}-min`} type="number" step={1} value={minInput} onChange={(e) => onMinChange(e.target.value)} className={numInputClass} />
        </div>
        <div className="space-y-1">
          <label htmlFor={`${idPrefix}-max`} className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {isWide ? "Maximum" : "Max"}
          </label>
          <input id={`${idPrefix}-max`} type="number" step={1} value={maxInput} onChange={(e) => onMaxChange(e.target.value)} className={numInputClass} />
        </div>
        <div className="space-y-1">
          <label htmlFor={`${idPrefix}-step`} className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Step
          </label>
          <input id={`${idPrefix}-step`} type="number" min={1} step={1} value={stepInput} onChange={(e) => onStepChange(e.target.value)} className={numInputClass} />
        </div>
        <div className="space-y-1">
          <label htmlFor={`${idPrefix}-pad`} className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {isWide ? "Zero-pad width" : "Zero-pad"}
          </label>
          <input id={`${idPrefix}-pad`} type="number" min={0} max={12} step={1} value={padInput} onChange={(e) => onPadChange(e.target.value)} className={numInputClass} />
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor={`${idPrefix}-excluded`} className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {isWide ? "Excluded numbers (comma or space separated)" : "Exclude numbers (optional)"}
        </label>
        <input
          id={`${idPrefix}-excluded`}
          type="text"
          value={excludedInput}
          onChange={(e) => onExcludedChange(e.target.value)}
          placeholder={isWide ? "e.g. 4, 13, 42" : "e.g. 13, 27"}
          className={exclInputClass}
        />
      </div>
    </>
  );
}
