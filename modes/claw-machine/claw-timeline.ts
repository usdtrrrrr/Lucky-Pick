// modes/claw-machine/claw-timeline.ts — Timeline step scheduler and phase types for Claw Machine
import type { ModePickResult } from "@/types";
import { CHUTE_X_PERCENT, type ClawMachinePlan } from "./claw-machine.logic";

export type ClawPhase =
  | "ready"
  | "drifting"
  | "hovering"
  | "descending"
  | "wobbling"
  | "slipped"
  | "carrying"
  | "won";

export interface ClawTimelineCallbacks {
  schedule: (fn: () => void, delayMs: number, runId: number) => void;
  setPhase: (phase: ClawPhase) => void;
  setClawXPercent: (xPercent: number) => void;
  setCableDropPx: (dropPx: number) => void;
  setProngsOpen: (open: boolean) => void;
  setGrabbedItemId: (itemId: string | null) => void;
  setLastResult: (result: ModePickResult | null) => void;
  onTick?: () => void;
  onPickComplete: (result: ModePickResult) => Promise<void>;
}

export function scheduleClawGrabSequence(
  plan: ClawMachinePlan,
  runId: number,
  cb: ClawTimelineCallbacks
): void {
  const targetX = plan.targetCapsule.xPercent;
  const dropPx = plan.targetCapsule.clawDropPx;
  const liftPx = Math.max(36, Math.round(dropPx * 0.52));

  cb.setPhase("drifting");
  cb.setProngsOpen(true);
  cb.setCableDropPx(26);
  cb.setClawXPercent(plan.sweepXPercent);
  cb.onTick?.();

  cb.schedule(() => {
    cb.setClawXPercent(targetX);
    cb.setPhase("hovering");
    cb.onTick?.();
  }, 520, runId);

  cb.schedule(() => {
    cb.setPhase("descending");
    cb.setCableDropPx(dropPx);
    cb.onTick?.();
  }, 1080, runId);

  cb.schedule(() => {
    cb.setProngsOpen(false);
    cb.setGrabbedItemId(plan.targetCapsule.item.id);
    cb.setCableDropPx(liftPx);
    cb.setPhase("wobbling");
    cb.onTick?.();
  }, 1680, runId);

  if (plan.didSlip) {
    cb.schedule(() => {
      cb.setProngsOpen(true);
      cb.setGrabbedItemId(null);
      cb.setPhase("slipped");
      cb.onTick?.();
    }, 2280, runId);

    cb.schedule(() => {
      cb.setPhase("descending");
      cb.setCableDropPx(dropPx);
      cb.onTick?.();
    }, 2720, runId);

    cb.schedule(() => {
      cb.setProngsOpen(false);
      cb.setGrabbedItemId(plan.targetCapsule.item.id);
      cb.setCableDropPx(44);
      cb.setPhase("carrying");
      cb.setClawXPercent(CHUTE_X_PERCENT);
      cb.onTick?.();
    }, 3240, runId);

    cb.schedule(() => {
      cb.setProngsOpen(true);
      cb.setPhase("won");
      cb.setLastResult(plan.result);
      void cb.onPickComplete(plan.result);
    }, 3980, runId);
    return;
  }

  cb.schedule(() => {
    cb.setCableDropPx(44);
    cb.setPhase("carrying");
    cb.setClawXPercent(CHUTE_X_PERCENT);
    cb.onTick?.();
  }, 2260, runId);

  cb.schedule(() => {
    cb.setProngsOpen(true);
    cb.setPhase("won");
    cb.setLastResult(plan.result);
    void cb.onPickComplete(plan.result);
  }, 3020, runId);
}
