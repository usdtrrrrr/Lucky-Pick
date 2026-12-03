# Claw Machine All-Items Capsule Pile Report

**Generated (UTC):** `2026-12-03T12-38-50Z`

## Summary

- Removed the 15-capsule cap (`MAX_CLAW_CAPSULES` and `sampleClawCapsules`) so every item in the pool is placed as a capsule inside the cabinet.
- Added a pure hexagonal capsule pile layout helper (`modes/claw-machine/claw-capsule-layout.ts`) that sizes and arranges all capsules cleanly inside the cabinet pit with zero overlap and computes each capsule's exact claw coordinates (`xPercent`, `clawDropPx`).
- Updated `ClawCabinetStage` to render a larger cabinet with small glossy label-less colored capsules for `compact` and `dense` tiers, revealing the gripped capsule's full name prominently when the claw grips it and upon delivery to the chute while preserving winner-first selection and slip suspense.
- Kept every file in `modes/claw-machine/` under 250 lines.

## File Line Counts (`wc -l modes/claw-machine/*`)

```text
  190 modes/claw-machine/ClawCabinetStage.tsx
  183 modes/claw-machine/ClawMachineView.tsx
   69 modes/claw-machine/ClawOddsList.tsx
  157 modes/claw-machine/claw-capsule-layout.ts
  148 modes/claw-machine/claw-machine.logic.ts
   35 modes/claw-machine/index.ts
  234 modes/claw-machine/useClawMachine.ts
 1016 total
```

## Verification Script Output (Counts 2–60 & Weighted Odds)

Verified across counts 2–60 and 2 cabinet dimensions (`360x330`, `640x350`) that:
1. All capsules are placed inside the cabinet pit bounds.
2. The claw targets and reaches the exact drawn capsule.
3. Weighted draw probabilities hold across 20,000 trials.

```text
All capsules inside cabinet bounds (counts 2-60 x 2 sizes): 118/118
Claw reaches exact drawn capsule (counts 2-60): 59/59
Weighted odds check (20000 draws, weights 1..5): max abs error 0.34% (limit 1.50%)
N=60 @ 640x350: radius=15px, rows=4, pit=[130..628]
```

## Lint Output (`npm run lint`)

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

Exit code: `0`

## Build Output (`npm run build`)

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 74ms

  Creating an optimized production build ...
✓ Compiled successfully in 3.5s
  Running TypeScript ...
  Finished TypeScript in 4.9s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 484ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

Exit code: `0`
