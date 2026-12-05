// modes/claw-machine/claw-timeline.ts — Paced timeline runner executing slow drift, hover ~1s, descent, grip ~1s, lift/slip, carry, release, and reveal beat
import { CHUTE_X_PERCENT, type ClawMachinePlan } from "./claw-machine.logic";
import type { ClawPhase, ClawPacingSchedule } from "./claw-pacing";

export type { ClawPhase };

export interface ClawTimelineCallbacks {
  schedule: (fn: () => void, delayMs: number, runId: number) => void;
  setPhase: (phase: ClawPhase) => void;
  setMoveDurationSec: (seconds: number) => void;
  setClawXPercent: (xPercent: number) => void;
  setCableDropPx: (dropPx: number) => void;
  setProngsOpen: (open: boolean) => void;
  setGrabbedItemId: (itemId: string | null) => void;
  onTick?: () => void;
  onFinalize: (plan: ClawMachinePlan) => void;
}

export function scheduleClawGrabSequence(
  plan: ClawMachinePlan,
  pacing: ClawPacingSchedule,
  runId: number,
  cb: ClawTimelineCallbacks
): void {
  const targetX = plan.targetCapsule.xPercent;
  const dropPx = plan.targetCapsule.clawDropPx;
  const liftPx = Math.max(36, Math.round(dropPx * 0.52));
  const prizeId = plan.targetCapsule.item.id;
  let liftAttempt = 0;

  for (const step of pacing.steps) {
    const runAt = () => {
      const sec = Math.max(0.25, (step.durationMs * 0.85) / 1000);
      cb.setMoveDurationSec(sec);
      cb.setPhase(step.phase);

      switch (step.phase) {
        case "drifting": {
          cb.setProngsOpen(true);
          cb.setCableDropPx(26);
          cb.setClawXPercent(plan.sweepXPercent);
          cb.onTick?.();
          break;
        }
        case "hovering": {
          cb.setMoveDurationSec(Math.max(0.25, (step.durationMs * 0.6) / 1000));
          cb.setClawXPercent(targetX);
          cb.onTick?.();
          break;
        }
        case "descending": {
          cb.setProngsOpen(true);
          cb.setCableDropPx(dropPx);
          cb.onTick?.();
          break;
        }
        case "gripping": {
          cb.setProngsOpen(false);
          cb.setGrabbedItemId(prizeId);
          cb.onTick?.();
          break;
        }
        case "wobbling": {
          liftAttempt += 1;
          cb.setProngsOpen(false);
          cb.setGrabbedItemId(prizeId);
          cb.setCableDropPx(liftPx);
          cb.onTick?.();
          break;
        }
        case "slipped": {
          cb.setProngsOpen(true);
          cb.setGrabbedItemId(null);
          cb.onTick?.();
          break;
        }
        case "lifting": {
          liftAttempt += 1;
          cb.setProngsOpen(false);
          cb.setGrabbedItemId(prizeId);
          cb.setCableDropPx(liftAttempt > 1 ? 44 : liftPx);
          cb.onTick?.();
          break;
        }
        case "carrying": {
          cb.setCableDropPx(44);
          cb.setClawXPercent(CHUTE_X_PERCENT);
          cb.onTick?.();
          break;
        }
        case "releasing": {
          cb.setProngsOpen(true);
          cb.onTick?.();
          break;
        }
        case "reveal-beat": {
          break;
        }
        default:
          break;
      }
    };

    if (step.atMs === 0) {
      runAt();
    } else {
      cb.schedule(runAt, step.atMs, runId);
    }
  }

  cb.schedule(() => {
    cb.onFinalize(plan);
  }, pacing.revealAtMs, runId);
}
