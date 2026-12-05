# Report: Slot Machine Split Name Reels, Tease Beat, and Merge Ending
**Timestamp**: 2026-12-05T08-40-52Z

## 1. Overview & Architectural Changes
- Implemented authentic Vietnamese name splitting (`Họ`, `Tên đệm`, `Tên`) in `lib/pick/vietnamese-name-splitter.ts` supporting compound surnames (`Âu Dương`, `Tôn Thất`, `Đặng Trần`, etc.) and upholding the join invariant (`joinVietnameseNameParts(split(name)) === name`) with 100% precision.
- Built auto-detection of person-name pools (`isPersonNameList`), toggling 3 split reels labeled `HỌ`, `TÊN ĐỆM`, `TÊN` with larger typography (`text-base font-bold sm:text-lg`).
- Added left-to-right drum stop order (`surname` -> `middle` -> `given`) with tease beat detection when competitors share the winner's surname and middle name.
- Implemented `SlotMergeNameplate.tsx` with slide-together animation, glowing jackpot frame, and `aria-live="polite"` announcement.
- Refactored `modes/slot-machine/slot-machine.logic.ts` and `slot-probability.logic.ts` to ensure every source file in `modes/slot-machine/` remains strictly `< 250` lines.

---

## 2. Verification Script Output (`npx tsx scripts/verify-slot-machine-split.ts`)
```
=== STARTING SLOT MACHINE SPLIT & NAME PARTS VERIFICATION ===

[1] Testing sample name split & join invariants:
✓ All 8 sample name splits and joins passed perfectly.

[2] Testing 50-student list join invariant:
✓ 50-student join invariant: 50/50 exact matches (100.0%).

[3] Testing person name list auto-detection:
✓ Auto-detection: Student list identified as person names, prize list identified as non-names.

[4] Running 200 split-mode spins:
✓ 200 spins verified: 100% landed on exact Họ, Tên đệm, Tên parts in left-to-right order.
  (Tease beat triggered 6/200 times when competitor shared surname & middle).

[5] Testing 20,000 draws for weighted odds accuracy:
  Item w-1: expected 10.0%, actual 9.95% (1989/20000, diff: 0.06%)
  Item w-2: expected 20.0%, actual 20.01% (4002/20000, diff: 0.01%)
  Item w-3: expected 50.0%, actual 49.98% (9997/20000, diff: 0.01%)
  Item w-4: expected 20.0%, actual 20.06% (4012/20000, diff: 0.06%)
✓ 20,000 draws match weighted odds within statistical tolerance (diff < 1.5%).

[6] Checking line counts for all slot machine source files (< 250 lines):
  SlotCabinetFrame.tsx               : 219 lines
  SlotLeverArt.tsx                   : 87 lines
  SlotMachineOddsList.tsx            : 65 lines
  SlotMachineView.tsx                : 189 lines
  SlotMergeNameplate.tsx             : 77 lines
  SlotReelColumn.tsx                 : 168 lines
  SlotStatusIndicator.tsx            : 106 lines
  index.ts                           : 30 lines
  slot-machine-pacing.ts             : 88 lines
  slot-machine-split.logic.ts        : 220 lines
  slot-machine.gallery.tsx           : 56 lines
  slot-machine.logic.ts              : 168 lines
  slot-probability.logic.ts          : 147 lines
  useSlotMachine.ts                  : 240 lines
  ../../lib/pick/vietnamese-name-splitter.ts: 122 lines
✓ All slot machine files are strictly < 250 lines (max: useSlotMachine.ts with 240 lines).

=== ALL VERIFICATIONS PASSED SUCCESSFULLY ===
```

---

## 3. Lint Output (`npm run lint`)
```
> lucky-pick@0.1.0 lint
> eslint . && tsc --noEmit
```
(Exit code 0, 0 errors, 0 warnings)

---

## 4. Build Output (`npm run build`)
```
> lucky-pick@0.1.0 build
> NODE_ENV=production next build

▲ Next.js 16.4.6 (Turbopack)
✓ Running next.config.ts took 115ms
  Creating an optimized production build ...
✓ Compiled successfully in 21.5s
  Running TypeScript ...
  Finished TypeScript in 16.3s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/7) ...
  Generating static pages using 1 worker (1/7) 
  Generating static pages using 1 worker (3/7) 
  Generating static pages using 1 worker (5/7) 
✓ Generating static pages using 1 worker (7/7) in 725ms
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

---

## 5. Git Diff Stat (`git diff --stat`)
```
 lib/pick/vietnamese-name-splitter.ts     |  11 +-
 modes/slot-machine/SlotCabinetFrame.tsx  |  24 ++++-
 modes/slot-machine/SlotMachineView.tsx   | 103 ++++++------------
 modes/slot-machine/index.ts              |   1 -
 modes/slot-machine/slot-machine.logic.ts | 179 ++++++-------------------------
 modes/slot-machine/useSlotMachine.ts     |  56 ++++++++--
 scripts/verify-pacing-task2.ts           |   2 +-
 7 files changed, 143 insertions(+), 233 deletions(-)
```

---

## 6. Line Counts (`wc -l`)
```
  219 modes/slot-machine/SlotCabinetFrame.tsx
   87 modes/slot-machine/SlotLeverArt.tsx
   65 modes/slot-machine/SlotMachineOddsList.tsx
  189 modes/slot-machine/SlotMachineView.tsx
   77 modes/slot-machine/SlotMergeNameplate.tsx
  168 modes/slot-machine/SlotReelColumn.tsx
  106 modes/slot-machine/SlotStatusIndicator.tsx
   30 modes/slot-machine/index.ts
   88 modes/slot-machine/slot-machine-pacing.ts
  220 modes/slot-machine/slot-machine-split.logic.ts
   56 modes/slot-machine/slot-machine.gallery.tsx
  168 modes/slot-machine/slot-machine.logic.ts
  147 modes/slot-machine/slot-probability.logic.ts
  240 modes/slot-machine/useSlotMachine.ts
  122 lib/pick/vietnamese-name-splitter.ts
 1882 total
```
All files are strictly `< 250` lines.
