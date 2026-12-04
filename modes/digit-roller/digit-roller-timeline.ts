// modes/digit-roller/digit-roller-timeline.ts — Split-flap lock timer and periodic tick scheduler
import type { MutableRefObject } from "react";
import type { ModePickResult } from "@/types";
import type { DigitRollPlan } from "./digit-roller.logic";

export type DigitRollerPhase = "ready" | "rolling" | "suspense" | "settled";

interface ScheduleDigitRollOptions {
  plan: DigitRollPlan;
  runId: number;
  runIdRef: MutableRefObject<number>;
  timersRef: MutableRefObject<Set<ReturnType<typeof setTimeout>>>;
  intervalRef: MutableRefObject<ReturnType<typeof setInterval> | null>;
  periodicTicks: boolean;
  onTick?: () => void;
  setPhase: (phase: DigitRollerPhase) => void;
  setLockedCount: (count: number) => void;
  setLastResult: (result: ModePickResult) => void;
  recordDrawnId: (itemId: string) => void;
  onPickComplete: (result: ModePickResult) => Promise<void>;
}

export function scheduleDigitRollTimeline({
  plan,
  runId,
  runIdRef,
  timersRef,
  intervalRef,
  periodicTicks,
  onTick,
  setPhase,
  setLockedCount,
  setLastResult,
  recordDrawnId,
  onPickComplete,
}: ScheduleDigitRollOptions): void {
  const winner = plan.result.selectedItems[0];

  setPhase("rolling");
  onTick?.();
  if (periodicTicks) {
    intervalRef.current = setInterval(() => {
      if (runIdRef.current === runId) {
        onTick?.();
      }
    }, 130);
  }

  const lastIndex = plan.slots.length - 1;
  plan.slots.forEach((slot, index) => {
    const timer = setTimeout(() => {
      timersRef.current.delete(timer);
      if (runIdRef.current !== runId) return;

      setLockedCount(index + 1);
      onTick?.();

      if (lastIndex >= 1 && index === lastIndex - 1) {
        if (intervalRef.current !== null) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setPhase("suspense");
      }

      if (index === lastIndex) {
        if (intervalRef.current !== null) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        setPhase("settled");
        setLastResult(plan.result);
        if (winner) recordDrawnId(winner.id);
        void onPickComplete(plan.result);
      }
    }, slot.lockDelayMs);

    timersRef.current.add(timer);
  });
}
