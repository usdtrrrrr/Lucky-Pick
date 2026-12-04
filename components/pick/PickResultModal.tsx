"use client";

import { Ticket, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useMemo, useRef, useState } from "react";
import type { ModePickResult, Pool } from "@/types";
import { PickResultModalActions } from "./PickResultModalActions";
import {
  buildPickCopyText,
  parseTeamMetadata,
  PickDeleteConfirmBanner,
  PickResultTeamGrid,
} from "./PickResultTeamGrid";
import { useModalAccessibility } from "./useModalAccessibility";

interface PickResultModalProps {
  isOpen: boolean;
  result: ModePickResult | null;
  pool: Pool | null;
  onClose: () => void;
  onPickAgain: () => void;
  onRemoveAndPickAgain: (itemIds: string[]) => void;
  onRemoveFromList: (itemIds: string[]) => Promise<void>;
}

export function PickResultModal({
  isOpen,
  result,
  pool,
  onClose,
  onPickAgain,
  onRemoveAndPickAgain,
  onRemoveFromList,
}: PickResultModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const pickAgainBtnRef = useRef<HTMLButtonElement | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  const isTeamSplitter = result?.modeId === "team-splitter";
  const isRangePool = pool?.kind === "range";
  const teams = useMemo(() => parseTeamMetadata(result), [result]);
  const rarityTier =
    typeof result?.metadata?.rarityTier === "string"
      ? result.metadata.rarityTier
      : null;
  const selectedIds = useMemo(
    () => result?.selectedItems.map((item) => item.id) ?? [],
    [result]
  );

  const handleDismiss = useCallback(() => {
    setConfirmDelete(false);
    setCopied(false);
    onClose();
  }, [onClose]);

  useModalAccessibility({
    isOpen,
    dialogRef,
    initialFocusRef: pickAgainBtnRef,
    onDismiss: handleDismiss,
  });

  async function handleCopy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(buildPickCopyText(result, teams));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures in restricted environments.
    }
  }

  async function handleConfirmDelete() {
    if (selectedIds.length === 0 || isDeleting) return;
    setIsDeleting(true);
    try {
      await onRemoveFromList(selectedIds);
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && result ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            onClick={handleDismiss}
            aria-hidden="true"
            className="fixed inset-0 bg-zinc-950/60 backdrop-blur-[3px] dark:bg-black/75"
          />

          {/* Prize Ticket Modal Container */}
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pick-result-modal-title"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 12 }
            }
            animate={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 8 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.2,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border-4 border-amber-500 bg-[#fffdf8] shadow-2xl dark:border-amber-400 dark:bg-[#111325]"
          >
            {/* Ticket Notches at Header Boundary */}
            <span
              aria-hidden="true"
              className="absolute -left-3 top-[54px] z-20 h-6 w-3 rounded-r-full bg-zinc-950/60 dark:bg-black/75"
            />
            <span
              aria-hidden="true"
              className="absolute -right-3 top-[54px] z-20 h-6 w-3 rounded-l-full bg-zinc-950/60 dark:bg-black/75"
            />

            {/* Crimson Ticket Header */}
            <div className="relative flex items-center justify-between border-b-2 border-dashed border-amber-400/80 bg-gradient-to-r from-rose-800 via-rose-700 to-rose-800 px-5 py-3 text-white">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-400 text-rose-950 shadow-xs">
                  <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="pick-result-modal-title"
                    className="font-pixel text-xs tracking-widest text-amber-300 uppercase"
                  >
                    ★ PRIZE TICKET · {isTeamSplitter ? "TEAMS READY" : "WINNER"} ★
                  </h2>
                  {pool && (
                    <p className="font-sans text-[11px] text-rose-200 truncate max-w-[240px]">
                      {pool.name}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Close result modal"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-500/50 bg-rose-900/60 text-rose-200 transition-colors hover:bg-rose-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Ticket Body Content */}
            <div className="p-6 space-y-5">
              {isTeamSplitter && teams.length > 0 ? (
                <PickResultTeamGrid teams={teams} />
              ) : (
                <div className="relative rounded-2xl border-2 border-amber-500/40 bg-gradient-to-b from-amber-50/60 via-white to-amber-50/40 p-6 text-center shadow-inner dark:border-amber-400/30 dark:from-zinc-950 dark:via-[#161834] dark:to-zinc-950">
                  <span className="font-pixel text-[11px] font-bold uppercase tracking-widest text-rose-700 dark:text-amber-400">
                    CONGRATULATIONS
                  </span>
                  <p className="my-2 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-rose-900 break-words drop-shadow-xs dark:text-amber-300">
                    {result.selectedItems.map((item) => item.label).join(", ")}
                  </p>
                  {rarityTier && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-amber-800 dark:text-amber-300">
                      Rarity: {rarityTier}
                    </span>
                  )}
                </div>
              )}

              {confirmDelete && (
                <PickDeleteConfirmBanner
                  poolName={pool?.name ?? "list"}
                  isDeleting={isDeleting}
                  onConfirm={() => void handleConfirmDelete()}
                  onCancel={() => setConfirmDelete(false)}
                />
              )}

              <PickResultModalActions
                pickAgainBtnRef={pickAgainBtnRef}
                isTeamSplitter={isTeamSplitter}
                isRangePool={isRangePool}
                confirmDelete={confirmDelete}
                hasSelectedIds={selectedIds.length > 0}
                copied={copied}
                onPickAgain={() => {
                  setConfirmDelete(false);
                  onPickAgain();
                }}
                onRemoveAndPickAgain={() => {
                  setConfirmDelete(false);
                  onRemoveAndPickAgain(selectedIds);
                }}
                onRequestDelete={() => setConfirmDelete(true)}
                onCopy={() => void handleCopy()}
                onDismiss={handleDismiss}
              />
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
