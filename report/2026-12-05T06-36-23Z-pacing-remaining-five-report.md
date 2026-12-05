# Pacing Adoption Report: Flip Card, Gift Box, Weighted Draw, Coin / Dice & Team Splitter

Timestamp: `2026-12-05T06:36:23Z`

## Summary of Changes
- **`modes/flip-card/`**: Added `flip-card-pacing.ts` (`5000ms` Dramatic: `slow-lift` 1400ms -> `edge-pause` 1500ms -> `turn-reveal` 1500ms -> `reveal-beat` 600ms) and updated `useFlipCard.ts`, `FlipCardTile.tsx`, `FlipCardDenseGrid.tsx`, and `FlipCardView.tsx` with slow lift, razor-thin 90° edge-on suspense pause, crawl turn to 180°, silent beat, and `Skip`.
- **`modes/gift-box/`**: Added `gift-box-pacing.ts` (`6000ms` Dramatic: `build-shake` 1600ms -> `pre-pop-pause` 900ms -> `lid-pop-rays` 1500ms -> `prize-rise` 1400ms -> `reveal-beat` 600ms) and updated `useGiftBox.ts`, `GiftBoxArt.tsx`, `GiftBoxTile.tsx`, `GiftBoxComfortableStage.tsx`, `GiftBoxDenseGrid.tsx`, `gift-box.logic.ts`, and `GiftBoxView.tsx` with escalating shake, pre-pop latch pause, ray reveal, rising prize, and `Skip`.
- **`modes/weighted-draw/`**: Added `weighted-draw-pacing.ts` (`9000ms` Dramatic: `tumble` 4100ms -> `tube-rise` 3500ms -> `pre-flip-beat` 600ms -> `nameplate-flip` 800ms) and updated `useWeightedDraw.ts`, `LotteryBlowerStage.tsx`, `LotteryWinnerPresenter.tsx`, `WeightedDrawResultStage.tsx`, and `WeightedDrawView.tsx` so the draw resolves upfront while animating air tumble, slow chute climb, silent pre-flip beat, nameplate flip, and `Skip`.
- **`modes/coin-dice/`**: Added `coin-dice-pacing.ts` (`6000ms` Dramatic: `toss` 1800ms -> `bounces` 1400ms -> `final-wobble` 2200ms -> `reveal-beat` 600ms) and updated `useCoinDice.ts`, `Coin3D.tsx`, `Dice3D.tsx`, `CoinDiceFeltTable.tsx`, `CoinDiceStatusReadout.tsx`, and `CoinDiceView.tsx` with airborne toss, felt bounces, long final damped wobble, silent beat, and `Skip`.
- **`modes/team-splitter/`**: Added `team-splitter-pacing.ts` (`12000ms` Dramatic: `deal-opening` 3200ms -> `deal-bursts` 4200ms -> `last-card-pause` 2500ms -> `final-cards-deal` 1500ms -> `reveal-beat` 600ms) and updated `useTeamSplitter.ts`, `TeamColumnsGrid.tsx`, and `TeamSplitterView.tsx` with dense-tier burst dealing, a ~2.5s Dramatic pause before each team's last card, and `Skip`.

## Verification Script Output (`npx tsx scripts/verify-pacing-task5.ts`)
```text
=== Task 5 Remaining 5 Modes Pacing Verification ===
[quick] flip-card=2500ms (edge=750ms) | gift-box=3000ms (prePop=450ms) | weighted-draw=4500ms (tube=1750ms, beat=300ms) | coin-dice=3000ms (wobble=1100ms) | team-splitter=6000ms (pause=1250ms, burst=3)
[dramatic] flip-card=5000ms (edge=1500ms) | gift-box=6000ms (prePop=900ms) | weighted-draw=9000ms (tube=3500ms, beat=600ms) | coin-dice=6000ms (wobble=2200ms) | team-splitter=12000ms (pause=2500ms, burst=3)
[epic] flip-card=8500ms (edge=2550ms) | gift-box=10200ms (prePop=1530ms) | weighted-draw=15300ms (tube=5950ms, beat=1020ms) | coin-dice=10200ms (wobble=3740ms) | team-splitter=20400ms (pause=4250ms, burst=3)
[reducedMotion] flip-card=0ms gift-box=0ms weighted-draw=0ms coin-dice=0ms team-splitter=0ms
ALL TASK 5 ASSERTIONS PASSED
```

## Line Counts (`wc -l`)
```text
    81 modes/flip-card/flip-card-pacing.ts
   155 modes/flip-card/flip-card.logic.ts
    25 modes/flip-card/index.ts
   226 modes/flip-card/useFlipCard.ts
   234 modes/flip-card/FlipCardDenseGrid.tsx
    64 modes/flip-card/FlipCardOddsList.tsx
   218 modes/flip-card/FlipCardTile.tsx
   229 modes/flip-card/FlipCardView.tsx
   133 modes/flip-card/PokerCardBackSvg.tsx
    85 modes/flip-card/PokerCardSuitCrest.tsx
    58 modes/flip-card/flip-card.gallery.tsx
    84 modes/gift-box/gift-box-pacing.ts
   175 modes/gift-box/gift-box.logic.ts
    26 modes/gift-box/index.ts
   245 modes/gift-box/useGiftBox.ts
   233 modes/gift-box/GiftBoxArt.tsx
   151 modes/gift-box/GiftBoxComfortableStage.tsx
   191 modes/gift-box/GiftBoxDenseGrid.tsx
    80 modes/gift-box/GiftBoxOddsList.tsx
   101 modes/gift-box/GiftBoxTile.tsx
   130 modes/gift-box/GiftBoxView.tsx
    32 modes/gift-box/gift-box.gallery.tsx
    26 modes/weighted-draw/index.ts
   234 modes/weighted-draw/useWeightedDraw.ts
    86 modes/weighted-draw/weighted-draw-pacing.ts
   109 modes/weighted-draw/weighted-draw.logic.ts
    94 modes/weighted-draw/LotteryBallArt.tsx
   208 modes/weighted-draw/LotteryBlowerStage.tsx
   117 modes/weighted-draw/LotteryWinnerPresenter.tsx
    62 modes/weighted-draw/WeightedDrawOddsList.tsx
    45 modes/weighted-draw/WeightedDrawResultStage.tsx
   140 modes/weighted-draw/WeightedDrawView.tsx
    28 modes/weighted-draw/weighted-draw.gallery.tsx
    86 modes/coin-dice/coin-dice-faces.ts
   100 modes/coin-dice/coin-dice-pacing.ts
   151 modes/coin-dice/coin-dice.logic.ts
    34 modes/coin-dice/index.ts
   244 modes/coin-dice/useCoinDice.ts
   129 modes/coin-dice/Coin3D.tsx
    98 modes/coin-dice/CoinDiceFeltTable.tsx
    64 modes/coin-dice/CoinDiceOddsList.tsx
   130 modes/coin-dice/CoinDiceStatusReadout.tsx
   163 modes/coin-dice/CoinDiceView.tsx
   123 modes/coin-dice/Dice3D.tsx
    45 modes/coin-dice/coin-dice.gallery.tsx
    36 modes/team-splitter/index.ts
   185 modes/team-splitter/team-splitter-pacing.ts
   167 modes/team-splitter/team-splitter.logic.ts
   229 modes/team-splitter/useTeamSplitter.ts
   148 modes/team-splitter/TeamColumnsGrid.tsx
    62 modes/team-splitter/TeamMascotCrest.tsx
   187 modes/team-splitter/TeamSplitterView.tsx
    48 modes/team-splitter/team-splitter.gallery.tsx
   112 scripts/verify-pacing-task5.ts
```

## Lint Output (`npm run lint`)
```text
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```

## Build Output (`npm run build`)
```text
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 41ms
  Creating an optimized production build ...
✓ Compiled successfully in 1723ms
  Running TypeScript ...
  Finished TypeScript in 3.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 523ms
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

## Git Diff Stat (`git diff --stat`)
```text
 modes/coin-dice/Coin3D.tsx                      |  35 +++-
 modes/coin-dice/CoinDiceFeltTable.tsx           |  47 +++--
 modes/coin-dice/CoinDiceStatusReadout.tsx       |  25 ++-
 modes/coin-dice/CoinDiceView.tsx                |  44 +++--
 modes/coin-dice/Dice3D.tsx                      |  33 +++-
 modes/coin-dice/useCoinDice.ts                  | 155 +++++++++++-----
 modes/flip-card/FlipCardDenseGrid.tsx           |  76 ++++++--
 modes/flip-card/FlipCardTile.tsx                |  94 ++++++++--
 modes/flip-card/FlipCardView.tsx                |  44 +++--
 modes/flip-card/useFlipCard.ts                  | 138 +++++++++++----
 modes/gift-box/GiftBoxArt.tsx                   |  84 +++++----
 modes/gift-box/GiftBoxComfortableStage.tsx      |  28 +--
 modes/gift-box/GiftBoxDenseGrid.tsx             |  33 ++--
 modes/gift-box/GiftBoxTile.tsx                  |  25 ++-
 modes/gift-box/GiftBoxView.tsx                  |  34 ++--
 modes/gift-box/gift-box.logic.ts                |   2 +-
 modes/gift-box/useGiftBox.ts                    | 225 +++++++++++++-----------
 modes/team-splitter/TeamColumnsGrid.tsx         |   8 +-
 modes/team-splitter/TeamSplitterView.tsx        |  41 +++--
 modes/team-splitter/useTeamSplitter.ts          | 149 ++++++++++------
 modes/weighted-draw/LotteryBlowerStage.tsx      |  67 ++++++--
 modes/weighted-draw/LotteryWinnerPresenter.tsx  |  46 +++--
 modes/weighted-draw/WeightedDrawResultStage.tsx |   9 +
 modes/weighted-draw/WeightedDrawView.tsx        |  20 ++-
 modes/weighted-draw/useWeightedDraw.ts          | 179 +++++++++++++++----
 25 files changed, 1132 insertions(+), 509 deletions(-)
```
