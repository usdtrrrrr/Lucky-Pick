// scripts/verify-pacing-audio.ts — Verification script for Web Audio pacing cue plans, phase ordering, silence windows, and skip cancellation
import assert from "node:assert/strict";
import {
  createPacingCueController,
  planPacingAudioCues,
  type PacingAudioDriver,
  type PacingTimerDriver,
} from "../lib/effects";
import {
  DRAMA_LEVELS,
  listModePacingProfiles,
  resolveModePacingTimeline,
  type PacingAudioCue,
} from "../lib/pacing";

interface VirtualTimerTask {
  id: number;
  runAtMs: number;
  fn: () => void;
  cleared: boolean;
}

function createVirtualHarness() {
  let nowMs = 0;
  let nextId = 1;
  const tasks: VirtualTimerTask[] = [];
  const firedLog: Array<{ atMs: number; kind: string; cue?: PacingAudioCue; durationMs?: number }> = [];
  let activeContinuous = 0;
  let stopAllCount = 0;
  let stopContinuousCount = 0;

  const timerDriver: PacingTimerDriver = {
    setTimeoutFn: (fn, delayMs) => {
      const id = nextId++;
      tasks.push({ id, runAtMs: nowMs + delayMs, fn, cleared: false });
      return id;
    },
    clearTimeoutFn: (handle) => {
      const task = tasks.find((t) => t.id === handle);
      if (task) task.cleared = true;
    },
  };

  const audioDriver: PacingAudioDriver = {
    triggerCue: (cue, durationMs) => {
      if (cue === "riser" || cue === "pulse" || cue === "drumroll") {
        activeContinuous += 1;
      }
      firedLog.push({ atMs: nowMs, kind: "cue", cue, durationMs });
    },
    stopContinuous: () => {
      activeContinuous = 0;
      stopContinuousCount += 1;
      firedLog.push({ atMs: nowMs, kind: "stopContinuous" });
    },
    stopAll: () => {
      activeContinuous = 0;
      stopAllCount += 1;
      firedLog.push({ atMs: nowMs, kind: "stopAll" });
    },
  };

  const advanceTo = (targetMs: number) => {
    while (true) {
      const pending = tasks
        .filter((t) => !t.cleared && t.runAtMs <= targetMs)
        .sort((a, b) => a.runAtMs - b.runAtMs || a.id - b.id);
      if (pending.length === 0) break;
      const next = pending[0];
      next.cleared = true;
      nowMs = next.runAtMs;
      next.fn();
    }
    nowMs = targetMs;
  };

  return {
    timerDriver,
    audioDriver,
    advanceTo,
    getFiredLog: () => firedLog,
    getActiveContinuous: () => activeContinuous,
    getStopAllCount: () => stopAllCount,
    getStopContinuousCount: () => stopContinuousCount,
    resetLog: () => {
      nowMs = 0;
      tasks.length = 0;
      firedLog.length = 0;
      activeContinuous = 0;
      stopAllCount = 0;
      stopContinuousCount = 0;
    },
  };
}

const profiles = listModePacingProfiles();
const seenCues = new Set<PacingAudioCue>();

console.log("=== Task 6 Web Audio Pacing Cue Scheduler Verification ===");

for (const profile of profiles) {
  for (const level of DRAMA_LEVELS) {
    const timeline = resolveModePacingTimeline(profile.modeId, level, false);
    const plan = planPacingAudioCues(timeline, { includeRevealWin: true });

    assert.ok(plan.silenceWindows.length >= 1, `${profile.modeId} must have at least one silence window`);

    // Assert phase order and zero audible overlap inside silence windows
    for (let i = 0; i < plan.cues.length; i += 1) {
      const cue = plan.cues[i];
      seenCues.add(cue.cue);
      if (i > 0) {
        assert.ok(
          cue.startMs >= plan.cues[i - 1].startMs,
          `${profile.modeId} ${level}: cue ${cue.id} out of order`
        );
      }
      if (cue.cue === "silence") {
        assert.equal(cue.emitsSound, false, "silence cue must not emit sound");
      } else {
        assert.equal(cue.emitsSound, true);
        for (const win of plan.silenceWindows) {
          const overlapsSilence = cue.startMs < win.endMs && cue.endMs > win.startMs;
          assert.equal(
            overlapsSilence,
            false,
            `${profile.modeId} ${level}: audible cue ${cue.id} [${cue.startMs},${cue.endMs}] overlaps silence [${win.startMs},${win.endMs}]`
          );
        }
      }
    }
  }
}

for (const cueType of ["tick", "riser", "pulse", "drumroll", "silence", "win"] as const) {
  assert.ok(seenCues.has(cueType), `Missing cue type coverage: ${cueType}`);
}
console.log(`All 12 modes x 3 drama levels verified; cue types covered: ${[...seenCues].join(", ")}`);

// Simulated execution checks
const harness = createVirtualHarness();
const controller = createPacingCueController(harness.audioDriver, harness.timerDriver);

for (const modeId of ["hot-potato", "weighted-draw", "flip-card", "gift-box", "spin-wheel"] as const) {
  harness.resetLog();
  const timeline = resolveModePacingTimeline(modeId, "dramatic", false);
  const plan = planPacingAudioCues(timeline, { includeRevealWin: true });
  controller.start(plan);
  harness.advanceTo(timeline.totalMs + 100);

  const cuesFired = harness.getFiredLog().filter((e) => e.kind === "cue").map((e) => e.cue);
  const expectedSoundCues = plan.cues.filter((c) => c.emitsSound).map((c) => c.cue);
  assert.deepEqual(cuesFired, expectedSoundCues, `${modeId}: fired cue order mismatch`);

  // Verify silence windows had zero cues fired inside them and continuous nodes stopped before silence
  for (const win of plan.silenceWindows) {
    const cuesInside = harness
      .getFiredLog()
      .filter((e) => e.kind === "cue" && e.atMs >= win.startMs && e.atMs < win.endMs);
    assert.equal(cuesInside.length, 0, `${modeId}: zero sound allowed inside silence window [${win.startMs},${win.endMs})`);
  }
  assert.ok(harness.getStopContinuousCount() >= 1, `${modeId}: silence stopContinuous must fire`);
  assert.equal(controller.getPendingTimerCount(), 0, `${modeId}: zero leftover timers after completion`);
  console.log(`[full-run ${modeId}] cues=[${cuesFired.join(" -> ")}] silenceWindows=${plan.silenceWindows.length}`);
}

// Verify Skip / cancel mid-run cancels all pending timers and active nodes immediately
harness.resetLog();
const cancelTimeline = resolveModePacingTimeline("gift-box", "dramatic", false);
const cancelPlan = planPacingAudioCues(cancelTimeline, { includeRevealWin: true });
controller.start(cancelPlan);
harness.advanceTo(Math.round(cancelTimeline.totalMs * 0.45));
const firedBeforeCancel = harness.getFiredLog().filter((e) => e.kind === "cue").length;
controller.cancelAll();
assert.equal(controller.getPendingTimerCount(), 0, "cancelAll must clear all pending timers");
assert.equal(harness.getActiveContinuous(), 0, "cancelAll must stop all active continuous nodes");
assert.ok(harness.getStopAllCount() >= 2, "cancelAll must invoke stopAll");
harness.advanceTo(cancelTimeline.totalMs + 2000);
const firedAfterCancel = harness.getFiredLog().filter((e) => e.kind === "cue").length;
assert.equal(firedAfterCancel, firedBeforeCancel, "zero additional cues may fire after cancelAll/skip");
console.log(`[skip-cancel gift-box] firedBefore=${firedBeforeCancel} firedAfter=${firedAfterCancel} pendingTimers=${controller.getPendingTimerCount()}`);

// Verify reducedMotion schedules zero timers & cues
harness.resetLog();
const reducedPlan = planPacingAudioCues(
  resolveModePacingTimeline("spin-wheel", "dramatic", true),
  { includeRevealWin: true }
);
controller.start(reducedPlan);
assert.equal(reducedPlan.cues.length, 0);
assert.equal(controller.getPendingTimerCount(), 0);
console.log("[reducedMotion] cues=0 pendingTimers=0");
console.log("ALL TASK 6 ASSERTIONS PASSED");
