"use client";

import { List, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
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
            className="fixed inset-0 bg-zinc-950/35 backdrop-blur-[1px] dark:bg-black/55"
          />

          <motion.aside
            initial={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.22,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div className="flex min-w-0 items-center gap-2">
                <List
                  className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <h2 className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {pool?.name ?? "Pool"}
                </h2>
                <span className="rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-xs tabular-nums text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  {itemCount}
                </span>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close pool drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-emerald-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {/* Target container populated via portal from active mode's CollapsibleOddsSection */}
              <div ref={onBodyElementChange} className="peer space-y-3" />

              {/* Fallback shown only when active mode has no CollapsibleOddsSection */}
              <div className="hidden peer-empty:block">
                {pool ? (
                  <div className="rounded-lg border border-zinc-200 bg-zinc-50/40 dark:border-zinc-800 dark:bg-zinc-950/30">
                    <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
                      <span>Pool items</span>
                      <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                        {pool.items.length}
                      </span>
                    </div>
                    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {pool.items.slice(0, 120).map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs"
                        >
                          <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">
                            {item.label}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
                            w {formatWeight(item.weight ?? 1)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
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
