# Task 4 Report — Adopt Pacing Profiles in `hot-potato` and `claw-machine`

- **Timestamp:** `2026-12-05T06-29-19Z`
- **Scope:** Adopted the shared `lib/pacing/` drama-scaled timelines (`quick`, `dramatic`, `epic`, `reducedMotion`) and `Skip` support in `hot-potato` and `claw-machine` while preserving winner-first selection logic.

## Summary of Changes
1. **`modes/hot-potato/`**:
   - Added `hot-potato-pacing.ts` (`computeHotPotatoPacingSchedule`) starting opening passes around `~0.7 s`, accelerating into `~0.15 s` frenzy intervals, slowing the final 3 passes back down into `0.6–1.2 s` (`720ms`, `940ms`, `1160ms` at Dramatic), and holding before explosion + `explosion-beat`.
   - Updated `hot-potato.logic.ts`, `useHotPotato.ts`, and `HotPotatoView.tsx` to mask linear fuse length, preserve winner-first targeting, consume `useDramaLevel`, and support instant `skipRound`.
2. **`modes/claw-machine/`**:
   - Added `claw-pacing.ts` (`computeClawPacingSchedule`) driving `drifting` -> `hovering` (`~1 s`) -> `descending` -> `gripping` (`~1 s`) -> `lifting` (with optional `slipped` drop & pause before re-grab) -> `carrying` -> `releasing` -> `reveal-beat`.
   - Updated `claw-timeline.ts`, `useClawMachine.ts`, `ClawArmArt.tsx`, `ClawCabinetStage.tsx`, and `ClawMachineView.tsx` to match dynamic crane motion durations, support slip pauses, and expose `skipGrab`.

## Literal Script Output (`npx tsx scripts/verify-pacing-task4.ts`)
```text
=== Task 4 Verification: Hot Potato ===
[hot-potato][quick] total=6000ms | open=350ms -> minFrenzy=69ms -> final3=[360, 470, 580]ms + hold=490ms PASS
[hot-potato][dramatic] total=12000ms | open=700ms -> minFrenzy=137ms -> final3=[720, 940, 1160]ms + hold=980ms PASS
[hot-potato][epic] total=20400ms | open=1190ms -> minFrenzy=234ms -> final3=[1224, 1598, 1971]ms + hold=1667ms PASS

=== Task 4 Verification: Claw Machine ===
[claw-machine][quick][slip=false] total=5500ms | hover=500ms | grip=500ms | phases=8 PASS
[claw-machine][quick][slip=true] total=5500ms | hover=500ms | grip=500ms | phases=11 PASS
[claw-machine][dramatic][slip=false] total=11000ms | hover=1000ms | grip=1000ms | phases=8 PASS
[claw-machine][dramatic][slip=true] total=11000ms | hover=1000ms | grip=1000ms | phases=11 PASS
[claw-machine][epic][slip=false] total=18700ms | hover=1700ms | grip=1700ms | phases=8 PASS
[claw-machine][epic][slip=true] total=18700ms | hover=1700ms | grip=1700ms | phases=11 PASS

[reduced-motion] hot-potato=0ms | claw-machine=0ms PASS
```

## Literal Lint & Build Output
```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit

> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 50ms
  Creating an optimized production build ...
✓ Compiled successfully in 1794ms
  Running TypeScript ...
  Finished TypeScript in 3.5s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 542ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /gallery/ui
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

## Literal Line Counts (`wc -l`)
```text
   118 modes/hot-potato/hot-potato-layout.ts
   131 modes/hot-potato/hot-potato-pacing.ts
   202 modes/hot-potato/hot-potato.logic.ts
    36 modes/hot-potato/index.ts
   193 modes/hot-potato/useHotPotato.ts
   203 modes/hot-potato/HotPotatoArena.tsx
   113 modes/hot-potato/HotPotatoAvatar.tsx
   147 modes/hot-potato/HotPotatoBombArt.tsx
    69 modes/hot-potato/HotPotatoOddsList.tsx
   167 modes/hot-potato/HotPotatoView.tsx
    28 modes/hot-potato/hot-potato.gallery.tsx
   157 modes/claw-machine/claw-capsule-layout.ts
   148 modes/claw-machine/claw-machine.logic.ts
   103 modes/claw-machine/claw-pacing.ts
   115 modes/claw-machine/claw-timeline.ts
    35 modes/claw-machine/index.ts
   196 modes/claw-machine/useClawMachine.ts
   107 modes/claw-machine/ClawArmArt.tsx
   232 modes/claw-machine/ClawCabinetStage.tsx
   188 modes/claw-machine/ClawMachineView.tsx
    69 modes/claw-machine/ClawOddsList.tsx
   121 modes/claw-machine/ClawPlushBody.tsx
    63 modes/claw-machine/ClawPlushToy.tsx
    23 modes/claw-machine/claw-machine.gallery.tsx
    94 scripts/verify-pacing-task4.ts
  3058 total
```

## Literal `git diff --stat`
```text
 modes/claw-machine/ClawArmArt.tsx       |   6 +-
 modes/claw-machine/ClawCabinetStage.tsx |  27 ++++--
 modes/claw-machine/ClawMachineView.tsx  |  21 +++-
 modes/claw-machine/claw-pacing.ts       | 103 ++++++++++++++++++++
 modes/claw-machine/claw-timeline.ts     | 165 +++++++++++++++++---------------
 modes/claw-machine/useClawMachine.ts    |  65 +++++++++----
 modes/hot-potato/HotPotatoView.tsx      |  10 +-
 modes/hot-potato/hot-potato-pacing.ts   | 131 +++++++++++++++++++++++++
 modes/hot-potato/hot-potato.logic.ts    |  47 ++++++---
 modes/hot-potato/useHotPotato.ts        |  74 ++++++++++----
 scripts/verify-pacing-task4.ts          |  94 ++++++++++++++++++
 11 files changed, 600 insertions(+), 143 deletions(-)
```
