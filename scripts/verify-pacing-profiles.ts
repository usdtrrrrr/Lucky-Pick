// scripts/verify-pacing-profiles.ts — Verification script for lib/pacing profiles, multipliers, crawl curve, and reduced-motion collapse
import {
  DRAMA_LEVELS,
  DRAMA_MULTIPLIERS,
  applyPacingEasing,
  easeCrawl,
  listModePacingProfiles,
  resolveModePacingTimeline,
} from "../lib/pacing";

const EXPECTED_DRAMATIC_TARGETS_MS: Record<string, number> = {
  "spin-wheel": 10000,
  "slot-machine": 9000,
  plinko: 8000,
  "duck-race": 16000,
  "hot-potato": 12000,
  "claw-machine": 11000,
  "flip-card": 5000,
  "gift-box": 6000,
  "weighted-draw": 9000,
  "coin-dice": 6000,
  "digit-roller": 9000,
  "team-splitter": 12000,
};

function main(): void {
  const profiles = listModePacingProfiles();
  if (profiles.length !== 12) {
    throw new Error(`Expected 12 mode pacing profiles, found ${profiles.length}`);
  }

  console.log("=== MODE PACING PROFILES & DRAMA TOTALS ===");

  for (const profile of profiles) {
    const expectedBase = EXPECTED_DRAMATIC_TARGETS_MS[profile.modeId];
    if (expectedBase === undefined) {
      throw new Error(`Unexpected modeId ${profile.modeId}`);
    }

    const phaseSummary = profile.phases
      .map(
        (p) =>
          `${p.name}(${p.baseDurationMs}ms,${p.easing}${p.cue ? `,cue:${p.cue}` : ""})`
      )
      .join(" -> ");

    console.log(`\n[${profile.modeId}] target=${expectedBase}ms`);
    console.log(`  phases: ${phaseSummary}`);

    for (const level of DRAMA_LEVELS) {
      const timeline = resolveModePacingTimeline(profile.modeId, level, false);
      const target = expectedBase * DRAMA_MULTIPLIERS[level];
      const deltaPct = Math.abs(timeline.totalMs - target) / target;

      if (deltaPct > 0.15) {
        throw new Error(
          `${profile.modeId} (${level}) total ${timeline.totalMs}ms exceeds 15% tolerance from ${target}ms`
        );
      }

      console.log(
        `  ${level.padEnd(8)} (x${DRAMA_MULTIPLIERS[level]}): ${timeline.totalMs}ms (target ${target}ms, diff ${(deltaPct * 100).toFixed(2)}%)`
      );
    }

    const reduced = resolveModePacingTimeline(profile.modeId, "dramatic", true);
    if (reduced.totalMs !== 0 || reduced.phases.some((p) => p.durationMs !== 0)) {
      throw new Error(`${profile.modeId} failed reduced-motion collapse to 0ms`);
    }
    console.log(`  reduced : ${reduced.totalMs}ms (collapsed)`);
  }

  const crawlAt0 = easeCrawl(0);
  const crawlAt60 = easeCrawl(0.6);
  const crawlAt100 = easeCrawl(1);
  const tailSharePct = (1 - crawlAt60) * 100;

  if (crawlAt0 !== 0 || crawlAt100 !== 1 || tailSharePct > 15) {
    throw new Error(
      `easeCrawl invalid: at0=${crawlAt0}, at0.6=${crawlAt60}, at1=${crawlAt100}`
    );
  }

  const sampleLinear = applyPacingEasing("linear", 0.5);
  if (sampleLinear !== 0.5) {
    throw new Error(`applyPacingEasing linear(0.5) expected 0.5, got ${sampleLinear}`);
  }

  console.log(
    `\n=== EASING VERIFICATION ===\neaseCrawl(0)=${crawlAt0}, easeCrawl(0.6)=${crawlAt60.toFixed(4)}, easeCrawl(1)=${crawlAt100}, tail40%=${tailSharePct.toFixed(2)}% (<= 15% PASS)`
  );
  console.log("\nALL 12 PROFILES VERIFIED WITHIN 15% TOLERANCE.");
}

main();
