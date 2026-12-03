# Flip Card Mode Implementation & Verification Report

Generated: 2026-12-02T14:33:08.953Z

## Summary
Implemented the pluggable `flip-card` mode in `modes/flip-card/` and registered it in `modes/index.ts`:
- `modes/flip-card/flip-card.logic.ts` — crypto-backed Fisher-Yates deck shuffle (`createShuffledCardDeck`), weighted probability calculation, and weighted crypto draw (`runFlipCard`, min 2 items).
- `modes/flip-card/useFlipCard.ts` — mode-local hook managing deck round state, face-down card selection, Framer Motion flip completion callback, `prefers-reduced-motion` handling, reshuffle, and recording via `onPickComplete` (`PickHistoryRepository`).
- `modes/flip-card/FlipCardTile.tsx` — tactile 3D flip card subcomponent (`rotateY` with `preserve-3d` and `backface-visibility: hidden`).
- `modes/flip-card/FlipCardView.tsx` — main Flip Card view with header, Reshuffle action, shuffled face-down card grid, reveal readout, and pool card odds table.
- `modes/flip-card/index.ts` — `flipCardMode` `ModeModule` definition and public exports.

## Sibling-Mode Import Boundary Check
```text
No sibling-mode imports found.
```

## Line Count of Every File in `modes/`
```text
  155 modes/flip-card/flip-card.logic.ts
  132 modes/flip-card/FlipCardTile.tsx
  200 modes/flip-card/FlipCardView.tsx
   25 modes/flip-card/index.ts
  137 modes/flip-card/useFlipCard.ts
   49 modes/index.ts
   12 modes/mode-module.interface.ts
  149 modes/PickHistoryPanel.tsx
  114 modes/PickWorkspaceSidebar.tsx
  168 modes/PickWorkspace.tsx
   20 modes/registry.ts
   31 modes/spin-wheel/index.ts
  224 modes/spin-wheel/spin-wheel.logic.ts
  138 modes/spin-wheel/SpinWheelSvg.tsx
  245 modes/spin-wheel/SpinWheelView.tsx
   93 modes/usePickWorkspaceState.ts
   26 modes/weighted-draw/index.ts
  123 modes/weighted-draw/useWeightedDraw.ts
  109 modes/weighted-draw/weighted-draw.logic.ts
   58 modes/weighted-draw/WeightedDrawOddsList.tsx
   97 modes/weighted-draw/WeightedDrawResultStage.tsx
  118 modes/weighted-draw/WeightedDrawView.tsx
 2423 total
```

## Literal Verification Script Output (Weighted Odds & History Persistence)
```text
[PASS] Registry includes modes: weighted-draw, spin-wheel, flip-card
[PASS] Guard rejected < 2 items for flip-card.
[PASS] 100 shuffled decks produced 24 distinct permutations of 4 cards.
Weighted draw distribution across 20000 crypto draws:
  - Gold Key (w=5): observed=50.13% expected=50.00% diff=0.13%
  - Silver Key (w=3): observed=30.19% expected=30.00% diff=0.19%
  - Bronze Key (w=1.5): observed=14.67% expected=15.00% diff=0.33%
  - Mystery Token (w=0.5): observed=5.01% expected=5.00% diff=0.01%
[PASS] All weighted odds converged within 1.5% of expected probabilities.
[PASS] Persisted flip-card pick pick_mx686fwg_fnjbwp6p (Silver Key) survived adapter reload.
```

## Literal `npm run lint` Output
```text

> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

## Literal `npm run build` Output
```text

> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 90ms

  Creating an optimized production build ...
✓ Compiled successfully in 4.0s
  Running TypeScript ...
  Finished TypeScript in 5.3s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/5) ...
  Generating static pages using 1 worker (1/5) 
  Generating static pages using 1 worker (2/5) 
  Generating static pages using 1 worker (3/5) 
✓ Generating static pages using 1 worker (5/5) in 483ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /lists
└ ○ /pick


○  (Static)  prerendered as static content
```
