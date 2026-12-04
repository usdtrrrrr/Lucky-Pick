// modes/PickPoolDrawer.tsx — Dark ink panel with gold trim for active mode pool drawer
"use client";

import { List, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { Chip } from "@/components/ui/Chip";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { Pool } from "@/types";

interface PickPoolDrawerProps {
  isOpen: boolean;
  pool: Pool | null;
  onBodyElementChange: (element: HTMLDivElement | null) => void;
  onClose: () => void;
}

export function PickPoolDrawer({
  isOpen,
  pool,
  onBodyElementChange,
  onClose,
}: PickPoolDrawerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const itemCount = pool?.items.length ?? 0;

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-40 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Active pool drawer"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
          />

          {/* Dark Ink Panel with Gold Trim */}
          <motion.aside
            initial={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.22,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l-4 border-amber-500 bg-[#0c0d1c] text-zinc-100 shadow-2xl ring-1 ring-amber-400/40"
          >
            {/* Ink Deck Header */}
            <div className="flex items-center justify-between gap-3 border-b-2 border-amber-500/40 bg-gradient-to-r from-zinc-950 via-[#151733] to-zinc-950 px-5 py-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-400/60 bg-amber-400/10 text-amber-300">
                  <List className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span className="block font-pixel text-[10px] tracking-widest text-amber-400/90 uppercase">
                    POOL ROSTER
                  </span>
                  <h2 className="truncate font-display text-sm font-bold text-zinc-50">
                    {pool?.name ?? "Pool Items"}
                  </h2>
                </div>
                <Chip variant="gold" size="sm">
                  {itemCount}
                </Chip>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close pool drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-400 transition-colors hover:border-amber-400 hover:bg-zinc-800 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Ink Panel Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 text-zinc-200">
              {/* Target container populated via portal from active mode's CollapsibleOddsSection */}
              <div ref={onBodyElementChange} className="peer space-y-3" />

              {/* Fallback shown only when active mode has no CollapsibleOddsSection */}
              <div className="hidden peer-empty:block">
                {pool ? (
                  <div className="rounded-xl border border-amber-500/30 bg-zinc-950/80 shadow-inner">
                    <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-2 text-xs font-semibold text-amber-300">
                      <span>Pool Items</span>
                      <span className="font-mono text-[11px] tabular-nums text-zinc-400">
                        {pool.items.length}
                      </span>
                    </div>
                    <ul className="divide-y divide-zinc-850">
                      {pool.items.slice(0, 120).map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 px-3.5 py-2 text-xs"
                        >
                          <span className="truncate font-medium text-zinc-200">
                            {item.label}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] tabular-nums text-amber-400/80">
                            w {formatWeight(item.weight ?? 1)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400">
                    Select a saved list to inspect its items.
                  </p>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
