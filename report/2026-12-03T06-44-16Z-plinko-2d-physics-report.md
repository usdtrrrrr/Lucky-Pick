# Plinko 2D Physics Simulation Report

Timestamp (UTC): `2026-12-03T06-44-16Z`

## Summary
- Replaced the scripted segment path in `modes/plinko/` with a pure fixed-timestep 2D physics simulation (`modes/plinko/plinko-physics.ts`) running at 120 Hz recorded frames with 2 substeps per frame (240 Hz integration), gravity, circular ball and pegs, restitution `0.5`, tangential friction `0.06`, side walls, and slot dividers with rounded top caps.
- Weighted cryptographic draw still selects the winning slot first; `createPlinkoDropPlan` runs up to 64 candidate physics drops starting near the target slot with jitter and keeps the first trajectory settling cleanly into the drawn slot, falling back to weak late-row steering only if needed.

## Verification Script Output (1,000 Drops)

```text
PLINKO 2D PHYSICS VERIFICATION (1000 DROPS): {  totalDrops: 1000,  landedInDrawnSlotPct: '100.00%',  totalFramesChecked: 353956,  minPegDistPx: 13.5,  requiredMinPegDistPx: 13.5,  maxFrameDisplacementPx: 6.559,  averageCandidatesTried: 1.61,  steeringFallbackRatePct: '0.00%',  observedWeightedShares: { a: '8.2%', b: '21.7%', c: '48.6%', d: '21.5%' }}
```

## Lint Output (`npm run lint`)

```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

(Exited with code 0, zero warnings or errors.)

## Build Output (`npm run build`)

```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 60ms
  Creating an optimized production build ...
✓ Compiled successfully in 1590ms
  Running TypeScript ...
  Finished TypeScript in 3.7s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5)
  Generating static pages using 1 worker (2/5)
  Generating static pages using 1 worker (3/5)
✓ Generating static pages using 1 worker (5/5) in 415ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

## Line Counts (`modes/plinko/`)

```text
  121 modes/plinko/PlinkoBoard.tsx
   77 modes/plinko/PlinkoOddsList.tsx
  181 modes/plinko/PlinkoView.tsx
   49 modes/plinko/index.ts
  159 modes/plinko/plinko-path.ts
  231 modes/plinko/plinko-physics.ts
  240 modes/plinko/plinko.logic.ts
  183 modes/plinko/usePlinko.ts
 1241 total
```
