// lib/effects/pacing-audio-registry.ts — Active Web Audio node cleanup registry and silence cancellation
import { onMuteActivated } from "./audio-context";

const continuousCleanups = new Set<() => void>();
const allAudioCleanups = new Set<() => void>();

export function registerPacingAudioCleanup(
  cleanup: () => void,
  continuous: boolean
): void {
  allAudioCleanups.add(cleanup);
  if (continuous) continuousCleanups.add(cleanup);
}

export function unregisterPacingAudioCleanup(cleanup: () => void): void {
  allAudioCleanups.delete(cleanup);
  continuousCleanups.delete(cleanup);
}

export function stopActiveContinuousCues(): void {
  const list = [...continuousCleanups];
  continuousCleanups.clear();
  for (const cleanup of list) {
    allAudioCleanups.delete(cleanup);
    cleanup();
  }
}

export function stopAllPacingAudio(): void {
  const list = [...allAudioCleanups];
  allAudioCleanups.clear();
  continuousCleanups.clear();
  for (const cleanup of list) cleanup();
}

export function getActivePacingAudioNodeCount(): number {
  return allAudioCleanups.size;
}

onMuteActivated(() => stopAllPacingAudio());
