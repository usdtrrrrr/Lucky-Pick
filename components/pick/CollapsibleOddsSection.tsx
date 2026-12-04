// components/pick/CollapsibleOddsSection.tsx — Shared pool/odds section that portals into the /pick Pool drawer when hosted in PickWorkspace
"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { createContext, useContext, useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { isOddsCollapsedByDefault } from "@/lib/pick/density";
import type { DensityTier } from "@/types";

export interface PoolDrawerPortalContextValue {
  container: HTMLElement | null;
}

export const PoolDrawerPortalContext = createContext<
  PoolDrawerPortalContextValue | undefined
>(undefined);

interface CollapsibleOddsSectionProps {
  title: string;
  itemCount: number;
  densityTier: DensityTier;
  summaryRight?: ReactNode;
  children: ReactNode;
}

export function CollapsibleOddsSection({
  title,
  itemCount,
  densityTier,
  summaryRight,
  children,
}: CollapsibleOddsSectionProps) {
  const portalContext = useContext(PoolDrawerPortalContext);
  const contentId = useId();
  const [override, setOverride] = useState<{
    tier: DensityTier;
    open: boolean;
  } | null>(null);

  if (portalContext !== undefined) {
    if (!portalContext.container) {
      return null;
    }

    return createPortal(
      <section className="flex flex-col rounded-lg border border-zinc-200 bg-zinc-50/40 dark:border-zinc-800 dark:bg-zinc-950/30">
        <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
          <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200">
            <span className="truncate">{title}</span>
            <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
              ({itemCount})
            </span>
          </div>
          {summaryRight ? (
            <div className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
              {summaryRight}
            </div>
          ) : null}
        </div>

        <div className="px-3 py-2.5">{children}</div>
      </section>,
      portalContext.container
    );
  }

  const defaultOpen = !isOddsCollapsedByDefault(densityTier);
  const isOpen = override?.tier === densityTier ? override.open : defaultOpen;

  const handleToggle = () => {
    setOverride({ tier: densityTier, open: !isOpen });
  };

  return (
    <section className="rounded-lg border border-zinc-200 bg-zinc-50/40 dark:border-zinc-800 dark:bg-zinc-950/30">
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <button
          type="button"
          onClick={handleToggle}
          aria-expanded={isOpen}
          aria-controls={contentId}
          className="flex min-w-0 flex-1 items-center gap-1.5 rounded text-left text-xs font-medium text-zinc-700 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:text-zinc-300 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
        >
          {isOpen ? (
            <ChevronDown
              className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
          ) : (
            <ChevronRight
              className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
          )}
          <span className="truncate">{title}</span>
          <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
            ({itemCount})
          </span>
        </button>

        {summaryRight ? (
          <div className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
            {summaryRight}
          </div>
        ) : (
          <span className="shrink-0 text-[11px] text-zinc-500 dark:text-zinc-400">
            {isOpen ? "Hide" : "Show"}
          </span>
        )}
      </div>

      {isOpen ? (
        <div
          id={contentId}
          className="max-h-48 overflow-y-auto border-t border-zinc-200 px-3 py-2 dark:border-zinc-800"
        >
          {children}
        </div>
      ) : null}
    </section>
  );
}
