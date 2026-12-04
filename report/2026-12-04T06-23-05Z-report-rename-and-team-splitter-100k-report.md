# Report Naming Cleanup and Team Splitter 100k Verification Report

Generated: 2026-12-04T06:23:05Z

## Summary
- Renamed all 17 non-timestamp-first files in `report/` to `YYYY-MM-DDTHH-mm-ssZ-<name>.md` reusing their exact original timestamps.
- Updated `RULES.md` to require timestamp-first naming unconditionally for all files in `report/`.
- Reran the Team Splitter weights-ignored verification across `100,000` shuffles (`teamCount: 2`, `tolerance: 1.0%`), confirming unbiased uniform distribution (`maxDeviationPct: 0.196%`, `passed: true`).

## Directory Listing (`ls -1 report/`)
```text
2026-12-02T06-08-06Z-init-build-report.md
2026-12-02T06-18-04Z-list-manager-report.md
2026-12-02T06-29-59Z-persistence-verification-report.md
2026-12-02T07-15-06Z-pick-modes-weighted-draw-report.md
2026-12-02T07-29-52Z-spin-wheel-mode-report.md
2026-12-02T12-08-16Z-config-and-pick-workspace-cleanup-report.md
2026-12-02T14-20-28Z-weighted-draw-split-report.md
2026-12-02T14-33-08Z-flip-card-mode-report.md
2026-12-03T05-33-11Z-slot-machine-mode-report.md
2026-12-03T05-39-16Z-gift-box-mode-report.md
2026-12-03T05-54-58Z-celebration-effects-report.md
2026-12-03T06-06-19Z-duck-race-mode-report.md
2026-12-03T06-13-39Z-claw-machine-mode-report.md
2026-12-03T06-13-39Z-coin-dice-mode-report.md
2026-12-03T06-13-39Z-hot-potato-mode-report.md
2026-12-03T06-13-39Z-plinko-mode-report.md
2026-12-03T06-13-39Z-team-splitter-mode-report.md
2026-12-03T06-29-04Z-range-pool-report.md
2026-12-03T06-32-19Z-digit-roller-mode-report.md
2026-12-03T06-35-27Z-pick-top-bar-redesign-report.md
2026-12-03T06-37-51Z-pick-history-drawer-and-present-mode-report.md
2026-12-03T06-44-16Z-plinko-2d-physics-report.md
2026-12-03T06-49-54Z-plinko-playback-effects-report.md
2026-12-03T06-55-18Z-result-modal-and-exclusions-report.md
2026-12-03T11-12-51Z-autorun-token-all-modes-report.md
2026-12-03T11-50-37Z-density-system-and-pick-stage-report.md
2026-12-03T12-03-37Z-flip-card-gift-box-dense-grid-report.md
2026-12-03T12-16-45Z-duck-race-all-items-report.md
2026-12-03T12-32-25Z-plinko-all-items-report.md
2026-12-03T12-36-20Z-hot-potato-concentric-rings-report.md
2026-12-03T12-38-50Z-claw-machine-all-items-report.md
2026-12-03T12-41-28Z-spin-wheel-and-multicolumn-odds-report.md
2026-12-04T02-12-30Z-shared-art-kit-and-gallery-report.md
2026-12-04T02-14-25Z-duck-race-svg-art-report.md
2026-12-04T02-16-26Z-claw-machine-arcade-art-report.md
2026-12-04T02-18-28Z-slot-machine-cabinet-art-report.md
2026-12-04T02-19-49Z-spin-wheel-gameshow-art-report.md
2026-12-04T02-21-23Z-flip-card-poker-art-report.md
2026-12-04T02-22-38Z-gift-box-unboxing-art-report.md
2026-12-04T02-23-59Z-weighted-draw-lottery-art-report.md
2026-12-04T02-25-53Z-plinko-gameshow-art-report.md
2026-12-04T02-27-11Z-hot-potato-cartoon-art-report.md
2026-12-04T02-28-23Z-coin-dice-3d-art-report.md
2026-12-04T02-29-26Z-team-splitter-art-and-gallery-report.md
2026-12-04T06-22-50Z-digit-roller-split-flap-report.md
2026-12-04T06-22-55Z-duck-race-twin-ponds-report.md
```

## Team Splitter 100,000-Shuffle Verification Script Output
```json
{
  "shuffles": 100000,
  "teamCount": 2,
  "tolerancePct": 1,
  "team1Counts": {
    "heavy": 50196,
    "a": 49838,
    "b": 49882,
    "c": 50084
  },
  "team1Pct": {
    "heavy": 50.196,
    "a": 49.838,
    "b": 49.882,
    "c": 50.084
  },
  "maxDeviationPct": 0.196,
  "passed": true
}
```

## Lint Output (`npm run lint`)
```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```
(Exit code 0, zero warnings or errors.)

## Build Output (`npm run build`)
```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)

✓ Running next.config.ts took 60ms
  Creating an optimized production build ...
✓ Compiled successfully in 16.3s
  Running TypeScript ...
  Finished TypeScript in 14.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/6) ...
  Generating static pages using 1 worker (1/6)
  Generating static pages using 1 worker (2/6)
  Generating static pages using 1 worker (4/6)
✓ Generating static pages using 1 worker (6/6) in 557ms
  Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /gallery
├ ○ /lists
└ ○ /pick
○  (Static)  prerendered as static content
```
