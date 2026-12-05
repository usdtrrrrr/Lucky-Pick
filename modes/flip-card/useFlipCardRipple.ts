// modes/flip-card/useFlipCardRipple.ts — Persisted "Reveal the rest" toggle and outward ripple scheduler
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DramaLevel } from "@/lib/pacing";
import {
  readRevealRestPreference,
  writeRevealRestPreference,
} from "@/lib/pick/reveal-rest-preference";
import {
  computeRippleSchedule,
  type RippleSchedule,
} from "@/lib/pick/reveal-ripple";
import type { PoolItem } from "@/types";
import { assignRemainingCardItems, type FlipCardSlot } from "./flip-card.logic";

export interface PreparedFlipRipple {
  schedule: RippleSchedule;
  assignedBySlotId: Record<string, PoolItem>;
  presentationDelayMs: number;
}

export function useFlipCardRipple() {
  const [revealTheRest, setRevealTheRest] = useState<boolean>(() =>
    readRevealRestPreference()
  );
  const [isWaving, setIsWaving] = useState(false);

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const waveIdRef = useRef(0);
  const pendingAssignRef = useRef<Record<string, PoolItem> | null>(null);

  const clearWaveTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      waveIdRef.current += 1;
      clearWaveTimers();
      pendingAssignRef.current = null;
    };
  }, [clearWaveTimers]);

  const toggleRevealTheRest = useCallback(() => {
    setRevealTheRest((prev) => {
      const next = !prev;
      writeRevealRestPreference(next);
      return next;
    });
  }, []);

  const resetRippleWave = useCallback(() => {
    waveIdRef.current += 1;
    clearWaveTimers();
    pendingAssignRef.current = null;
    setIsWaving(false);
  }, [clearWaveTimers]);

  const prepareRipple = useCallback(
    (
      winnerSlotId: string,
      deck: FlipCardSlot[],
      items: PoolItem[],
      winnerItem: PoolItem,
      columns: number,
      dramaLevel: DramaLevel,
      reducedMotion: boolean,
      wasSkipped: boolean
    ): PreparedFlipRipple => {
      const winnerIndex = Math.max(
        0,
        deck.findIndex((c) => c.slotId === winnerSlotId)
      );
      const schedule = computeRippleSchedule({
        winnerIndex,
        columns,
        totalCount: deck.length,
        dramaLevel,
        reducedMotion,
        revealRestEnabled: revealTheRest,
      });
      const assignedBySlotId = assignRemainingCardItems(
        deck,
        items,
        winnerSlotId,
        winnerItem
      );
      const presentationDelayMs =
        wasSkipped || !revealTheRest ? 0 : schedule.presentationDelayMs;
      return { schedule, assignedBySlotId, presentationDelayMs };
    },
    [revealTheRest]
  );

  const startRippleWave = useCallback(
    (
      deck: FlipCardSlot[],
      prepared: PreparedFlipRipple,
      immediate: boolean,
      onRevealMap: (batch: Record<string, PoolItem>) => void
    ) => {
      clearWaveTimers();
      const waveId = waveIdRef.current + 1;
      waveIdRef.current = waveId;

      if (!revealTheRest || prepared.schedule.steps.length === 0) {
        pendingAssignRef.current = null;
        setIsWaving(false);
        return;
      }

      if (immediate || prepared.schedule.waveTotalMs <= 0) {
        pendingAssignRef.current = null;
        setIsWaving(false);
        onRevealMap(prepared.assignedBySlotId);
        return;
      }

      pendingAssignRef.current = prepared.assignedBySlotId;
      setIsWaving(true);

      // Bucket ripple steps into ~24ms intervals for smooth outward rings.
      const buckets = new Map<number, Record<string, PoolItem>>();
      for (const step of prepared.schedule.steps) {
        const slot = deck[step.index];
        if (!slot) continue;
        const item = prepared.assignedBySlotId[slot.slotId];
        if (!item) continue;
        const bucketMs = Math.floor(step.delayMs / 24) * 24;
        const bucket = buckets.get(bucketMs) ?? {};
        bucket[slot.slotId] = item;
        buckets.set(bucketMs, bucket);
      }

      for (const [delayMs, batch] of buckets.entries()) {
        const tid = setTimeout(() => {
          timersRef.current.delete(tid);
          if (waveIdRef.current !== waveId) return;
          onRevealMap(batch);
        }, delayMs);
        timersRef.current.add(tid);
      }

      const endTid = setTimeout(() => {
        timersRef.current.delete(endTid);
        if (waveIdRef.current !== waveId) return;
        pendingAssignRef.current = null;
        setIsWaving(false);
      }, prepared.schedule.waveTotalMs + 20);
      timersRef.current.add(endTid);
    },
    [clearWaveTimers, revealTheRest]
  );

  const skipRippleWave = useCallback(
    (onRevealMap: (batch: Record<string, PoolItem>) => void) => {
      const pending = pendingAssignRef.current;
      waveIdRef.current += 1;
      clearWaveTimers();
      pendingAssignRef.current = null;
      setIsWaving(false);
      if (pending) onRevealMap(pending);
    },
    [clearWaveTimers]
  );

  return {
    revealTheRest,
    isWaving,
    toggleRevealTheRest,
    prepareRipple,
    startRippleWave,
    skipRippleWave,
    resetRippleWave,
  };
}
