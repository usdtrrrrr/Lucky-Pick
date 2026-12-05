// modes/coin-dice/CoinDiceStatusReadout.tsx — Unsupported count notice and animated toss/bounce/wobble outcome readout
"use client";

import { AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { formatWeight } from "@/lib/lists/parse-bulk-items";
import type { ModePickResult, PoolItem } from "@/types";
import {
  COIN_DICE_MAX_ITEMS,
  COIN_DICE_MIN_ITEMS,
  getCoinDiceWeight,
  type CoinDiceKind,
} from "./coin-dice.logic";
import type { CoinDicePhase } from "./coin-dice-pacing";

export function CoinDiceUnsupportedNotice({
  poolName,
  itemCount,
}: {
  poolName: string;
  itemCount: number;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 bg-transparent px-6 py-14 text-center">
      <AlertCircle
        className="h-6 w-6 text-amber-600 dark:text-amber-400"
        aria-hidden="true"
      />
      <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
        Coin / Dice supports {COIN_DICE_MIN_ITEMS} to {COIN_DICE_MAX_ITEMS} items
      </p>
      <p className="max-w-md text-xs text-zinc-500 dark:text-zinc-400">
        &ldquo;{poolName}&rdquo; currently has {itemCount} items. Use 2 items
        for a 3D coin flip, 3 to 6 items for a 3D die roll, or switch modes.
      </p>
    </div>
  );
}

interface CoinDiceStatusReadoutProps {
  phase: CoinDicePhase;
  kind: CoinDiceKind;
  itemCount: number;
  winningItem: PoolItem | null;
  lastResult: ModePickResult | null;
}

export function CoinDiceStatusReadout({
  phase,
  kind,
  itemCount,
  winningItem,
  lastResult,
}: CoinDiceStatusReadoutProps) {
  const activeHeadline =
    phase === "tumbling"
      ? kind === "coin"
        ? "Coin tumbling high..."
        : "Die tumbling in air..."
      : phase === "bouncing"
        ? "Bouncing on felt..."
        : phase === "wobbling"
          ? "Long final wobble..."
          : phase === "beat"
            ? "Holding on edge..."
            : null;

  return (
    <div className="min-h-[60px] text-center">
      <AnimatePresence mode="wait">
        {activeHeadline ? (
          <motion.div
            key={`cd-${phase}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
            className="space-y-1"
          >
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {activeHeadline}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Weighted crypto draw decides the landing face
            </p>
          </motion.div>
        ) : winningItem && lastResult ? (
          <motion.div
            key={lastResult.executedAt}
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-1"
          >
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Landed face up
            </p>
            <p className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {winningItem.label}
            </p>
            <p className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              Weight {formatWeight(getCoinDiceWeight(winningItem))} ·{" "}
              {((lastResult.probabilitiesByItemId[winningItem.id] ?? 0) * 100).toFixed(1)}
              % share
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="cd-ready"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="space-y-1"
          >
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              Ready to {kind === "coin" ? "flip" : "roll"}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {kind === "coin"
                ? "2-item pool renders a 3D coin flip."
                : `${itemCount}-item pool mapped onto a 6-sided 3D die.`}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
