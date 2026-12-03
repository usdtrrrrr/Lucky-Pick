# Plinko All-Items Scaled Physics & Roster Legend Report

**Generated (UTC):** `2026-12-03T12-32-25Z`

## Summary

- Removed the 12-slot cap (`MAX_PLINKO_SLOTS` and `samplePlinkoSlots`) so every item in the pool receives its own proportional-width slot (`buildPlinkoSlots`).
- Added `computePlinkoGeometry` to scale ball radius, peg radius, divider half-width, peg row count, and peg column spacing to slot count and narrowest slot width, with guaranteed wall-to-peg clearance so every slot from 2 to 60 items is physically reachable.
- Updated `PlinkoBoard` to render seat numbers inside narrow slots and added `PlinkoRosterLegend` below the board when labels do not fit, displaying the full item name only for the winning slot.
- Kept every file in `modes/plinko/` under 250 lines.

## File Line Counts (`wc -l modes/plinko/*`)

```text
  218 modes/plinko/PlinkoBoard.tsx
   69 modes/plinko/PlinkoOddsList.tsx
   53 modes/plinko/PlinkoRosterLegend.tsx
  196 modes/plinko/PlinkoView.tsx
   52 modes/plinko/index.ts
   94 modes/plinko/plinko-effects.ts
  185 modes/plinko/plinko-path.ts
  242 modes/plinko/plinko-physics.ts
  231 modes/plinko/plinko.logic.ts
  232 modes/plinko/usePlinko.ts
 1572 total
```

## Verification Script Output (Counts 2–60)

Verified across counts 2–60 (including weighted pools) that:
1. Slot widths sum exactly to `PLINKO_WORLD_W` (`640px`).
2. Every drawn drop (`createPlinkoDropPlan`) settles inside the drawn winning slot.
3. Targeted slot reachability (`createPlinkoDropPlanForSlot`) lands in the requested slot across edge/interior slots for 2–60 and every single slot at N = 2, 12, 30, and 60.

```text
Width sum exact (counts 2-60): 59/59 (max error 7.96e-13px)
Drawn drops landed in winning slot: 177/177
Targeted slot reachability (incl. ALL slots at N=2,12,30,60): 323/323
Geometry at N=60: ballRadius=3.46, pegRadius=1.73, dividerHalfW=0.53, pegColsBase=18, minSlotW=10.67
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
✓ Running next.config.ts took 48ms

  Creating an optimized production build ...
✓ Compiled successfully in 3.4s
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 412ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick

○  (Static)  prerendered as static content
```

Exit code: `0`
