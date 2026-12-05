"use client";

import { useEffect, useRef, useState } from "react";
import type { DigitSlotPlan } from "./digit-roller.logic";
import { computeSlotFlapStepTimesMs } from "./digit-roller-pacing";

interface DigitReelColumnProps {
  slot: DigitSlotPlan | null;
  slotCount?: number;
  isLocked: boolean;
  isLastSlot?: boolean;
  isSuspenseTarget: boolean;
  prefersReducedMotion: boolean;
  onFlapTick?: () => void;
}

function SplitFlapHalfText({
  char,
  half,
  textClass,
  sizeClass,
}: {
  char: string;
  half: "top" | "bottom";
  textClass: string;
  sizeClass: string;
}) {
  return (
    <span
      className={`pointer-events-none absolute inset-x-0 flex items-center justify-center font-mono font-bold tabular-nums select-none leading-none ${
        half === "top" ? "top-0 h-[200%]" : "bottom-0 h-[200%]"
      } ${sizeClass} ${textClass}`}
    >
      {char}
    </span>
  );
}

export function DigitReelColumn({
  slot,
  slotCount = 2,
  isLocked,
  isLastSlot = false,
  isSuspenseTarget,
  prefersReducedMotion,
  onFlapTick,
}: DigitReelColumnProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const onFlapTickRef = useRef(onFlapTick);

  useEffect(() => {
    onFlapTickRef.current = onFlapTick;
  }, [onFlapTick]);

  // Schedule progressive split-flap step times (with crawl deceleration on the final digit)
  useEffect(() => {
    if (!slot || isLocked || prefersReducedMotion) {
      return;
    }

    const stepTimesMs = computeSlotFlapStepTimesMs(
      slot.targetStripIndex,
      slot.lockDelayMs,
      slot.crawlStartMs,
      isLastSlot
    );
    if (stepTimesMs.length === 0) {
      return;
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    stepTimesMs.forEach((delayMs, idx) => {
      const nextStep = idx + 1;
      const timer = setTimeout(() => {
        setStepIndex(nextStep);
        onFlapTickRef.current?.();
      }, delayMs);
      timers.push(timer);
    });

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [isLastSlot, isLocked, prefersReducedMotion, slot]);

  const effectiveStep = !slot
    ? 0
    : isLocked || prefersReducedMotion
      ? slot.targetStripIndex
      : Math.min(stepIndex, slot.targetStripIndex);

  const prevChar = !slot
    ? "0"
    : (slot.stripChars[Math.max(0, effectiveStep - 1)] ?? slot.targetChar);

  const currentChar = !slot
    ? "0"
    : isLocked || prefersReducedMotion
      ? slot.targetChar
      : (slot.stripChars[effectiveStep] ?? slot.targetChar);

  const isAnimatingFlap =
    Boolean(slot) && !isLocked && !prefersReducedMotion && effectiveStep > 0;
  const showLockFlash = Boolean(slot) && isLocked && !prefersReducedMotion;

  const boxSizeClass =
    slotCount >= 4 ? "h-24 w-14 sm:h-28 sm:w-16" : "h-24 w-16 sm:h-28 sm:w-20";
  const fontSizeClass =
    slotCount >= 4 ? "text-4xl sm:text-5xl" : "text-5xl sm:text-6xl";
  const frameClass = isLocked
    ? "border-amber-400/80 shadow-[0_0_0_1px_rgba(251,191,36,0.35)]"
    : isSuspenseTarget
      ? "border-amber-500/70"
      : "border-zinc-700/90";
  const glyphColorClass = isLocked
    ? "text-amber-100"
    : slot
      ? "text-zinc-100"
      : "text-zinc-500";

  return (
    <div
      data-split-flap-tile="true"
      data-locked={isLocked ? "true" : "false"}
      data-lock-flash={showLockFlash ? "active" : "idle"}
      className={`relative rounded-xl border bg-zinc-950 p-1.5 shadow-inner transition-colors duration-150 ${frameClass}`}
    >
      <span
        aria-hidden="true"
        className={`mx-auto mb-1 block h-1.5 w-4 rounded-full transition-all duration-150 ${
          isLocked
            ? "bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)]"
            : isSuspenseTarget
              ? "bg-amber-500/80"
              : "bg-zinc-800"
        }`}
      />

      <div
        className={`relative overflow-hidden rounded-lg bg-zinc-950 ring-1 ring-black/80 ${boxSizeClass}`}
      >
        <div
          data-flap-half="top"
          className="absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-[7px] border-b border-black/80 bg-gradient-to-b from-zinc-800 via-zinc-850 to-zinc-900"
        >
          <SplitFlapHalfText char={currentChar} half="top" textClass={glyphColorClass} sizeClass={fontSizeClass} />
        </div>

        <div
          data-flap-half="bottom"
          className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-[7px] border-t border-zinc-700/40 bg-gradient-to-b from-zinc-900 to-zinc-950"
        >
          <SplitFlapHalfText char={currentChar} half="bottom" textClass={glyphColorClass} sizeClass={fontSizeClass} />
        </div>

        {isAnimatingFlap ? (
          <div
            key={`fold-top-${effectiveStep}`}
            aria-hidden="true"
            className="lp-flap-top-fold pointer-events-none absolute inset-x-0 top-0 z-10 h-1/2 overflow-hidden rounded-t-[7px] border-b border-black/90 bg-gradient-to-b from-zinc-800 to-zinc-900"
          >
            <SplitFlapHalfText char={prevChar} half="top" textClass="text-zinc-200" sizeClass={fontSizeClass} />
          </div>
        ) : null}

        {isAnimatingFlap ? (
          <div
            key={`fold-bot-${effectiveStep}`}
            aria-hidden="true"
            className="lp-flap-bottom-unfold pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/2 overflow-hidden rounded-b-[7px] border-t border-zinc-700/50 bg-gradient-to-b from-zinc-900 to-zinc-950"
          >
            <SplitFlapHalfText char={currentChar} half="bottom" textClass={glyphColorClass} sizeClass={fontSizeClass} />
          </div>
        ) : null}

        <div
          aria-hidden="true"
          data-split-flap-hinge-shadow="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-3 -translate-y-[1px] bg-gradient-to-b from-black/80 via-black/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[2.5px] -translate-y-1/2 bg-zinc-950"
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        >
          <rect x="0" y="45" width="4" height="10" rx="1" fill="#52525b" />
          <rect x="96" y="45" width="4" height="10" rx="1" fill="#52525b" />
          <circle cx="2" cy="50" r="1.2" fill="#d4d4d8" />
          <circle cx="98" cy="50" r="1.2" fill="#d4d4d8" />
        </svg>

        {showLockFlash ? (
          <div
            key={`lock-flash-${slot?.slotIndex}-${slot?.targetChar}`}
            aria-hidden="true"
            className="lp-flap-lock-flash pointer-events-none absolute inset-0 z-30 rounded-lg bg-gradient-to-b from-amber-200/80 via-amber-300/35 to-amber-100/60"
          />
        ) : null}
      </div>
    </div>
  );
}
