// modes/ModePickerPopover.tsx — Arcade Game Select popover with illuminated tiles and marquee header
"use client";

import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ModeId, Pool } from "@/types";
import type { ModeModule } from "./mode-module.interface";
import { ModeIcon } from "./ModeIcon";
import { computePopoverCoords, type PopoverCoords } from "./mode-popover-layout";

interface ModePickerPopoverProps {
  enabledModes: ModeModule[];
  activeMode: ModeModule | null;
  activePool: Pool | null;
  onSelectMode: (modeId: ModeId) => void;
}

export function ModePickerPopover({
  enabledModes,
  activeMode,
  activePool,
  onSelectMode,
}: ModePickerPopoverProps) {
  const popoverId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const updateCoords = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    setCoords(computePopoverCoords(trigger.getBoundingClientRect()));
  }, []);

  const openPopover = () => {
    const trigger = triggerRef.current;
    if (trigger) {
      setCoords(computePopoverCoords(trigger.getBoundingClientRect()));
    }
    setIsOpen(true);
  };

  const closePopover = useCallback((restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (
        !target ||
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      closePopover(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePopover(true);
      }
    };

    window.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updateCoords);
    window.addEventListener("scroll", updateCoords, true);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updateCoords);
      window.removeEventListener("scroll", updateCoords, true);
    };
  }, [closePopover, isOpen, updateCoords]);

  return (
    <div className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={popoverId}
        onClick={() => (isOpen ? closePopover(false) : openPopover())}
        className={`inline-flex h-9 items-center gap-1.5 rounded-xl border-2 px-2 text-xs font-semibold select-none transition-all hover:brightness-110 active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap ${
          isOpen
            ? "border-amber-400 bg-gradient-to-r from-rose-700 via-amber-500 to-rose-700 shadow-[0_2px_0_#b45309]"
            : "border-rose-900 bg-gradient-to-r from-rose-700 via-amber-500 to-rose-700 shadow-[0_2px_0_#881337]"
        }`}
      >
        <span className="lp-bulb h-1.5 w-1.5 rounded-full bg-amber-100 shadow-[0_0_4px_#fde047]" aria-hidden="true" />
        <span className="inline-flex h-6 items-center gap-1.5 rounded-lg bg-zinc-950 px-2 shadow-inner">
          <span className="flex h-4 w-4 items-center justify-center rounded bg-rose-600 text-white">
            <ModeIcon modeId={activeMode?.id} className="h-2.5 w-2.5" />
          </span>
          <span className="max-w-[130px] truncate font-display text-xs font-bold text-amber-300">
            {activeMode?.name ?? "Choose"}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-amber-300 transition-transform duration-150 ${
              isOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </span>
        <span
          style={{ animationDelay: "0.45s" }}
          className="lp-bulb h-1.5 w-1.5 rounded-full bg-amber-100 shadow-[0_0_4px_#fde047]"
          aria-hidden="true"
        />
      </button>

      {isOpen && coords ? (
        <div
          ref={popoverRef}
          id={popoverId}
          role="dialog"
          aria-label="Select pick mode"
          style={{
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            width: `${coords.width}px`,
            maxHeight: `${coords.maxHeight}px`,
          }}
          className="fixed z-40 flex flex-col overflow-hidden rounded-2xl border-4 border-rose-800 bg-[#fffdfa] shadow-2xl dark:border-rose-950 dark:bg-[#0c0e22]"
        >
          {/* Arcade Illuminated Header */}
          <div className="flex items-center justify-between border-b-2 border-rose-800 bg-gradient-to-r from-rose-700 via-amber-500 to-rose-700 px-4 py-2 dark:border-rose-950">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="lp-bulb h-2 w-2 rounded-full bg-amber-200" />
              <span style={{ animationDelay: "0.2s" }} className="lp-bulb h-2 w-2 rounded-full bg-amber-200" />
            </div>
            <span className="rounded bg-zinc-950/90 px-3 py-0.5 font-pixel text-xs font-bold tracking-widest text-amber-300 shadow-inner uppercase">
              ★ SELECT GAME ({enabledModes.length}) ★
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span style={{ animationDelay: "0.4s" }} className="lp-bulb h-2 w-2 rounded-full bg-amber-200" />
              <span style={{ animationDelay: "0.6s" }} className="lp-bulb h-2 w-2 rounded-full bg-amber-200" />
            </div>
          </div>

          {/* Game Select Tiles Grid */}
          <div className="grid grid-cols-1 gap-2 overflow-y-auto p-3 sm:grid-cols-2 lg:grid-cols-3">
            {enabledModes.map((mode) => {
              const isSelected = mode.id === activeMode?.id;
              const needsMoreItems =
                activePool !== null && activePool.items.length < mode.minItems;

              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    onSelectMode(mode.id);
                    closePopover(true);
                  }}
                  className={`group relative flex items-start gap-3 rounded-xl border-2 p-3 text-left transition-all duration-100 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isSelected
                      ? "border-amber-500 bg-gradient-to-b from-amber-100/80 via-amber-50 to-white shadow-md ring-2 ring-amber-400/70 dark:border-amber-400 dark:from-amber-950/50 dark:via-[#161834] dark:to-[#0f1124] dark:ring-amber-400/40"
                      : "border-zinc-200 bg-white hover:border-rose-400 hover:bg-rose-50/40 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-rose-800/80 dark:hover:bg-rose-950/30"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border shadow-xs transition-transform group-hover:scale-105 ${
                      isSelected
                        ? "border-amber-600 bg-gradient-to-b from-amber-400 to-amber-600 text-zinc-950"
                        : "border-rose-700 bg-gradient-to-b from-rose-500 to-rose-700 text-white dark:border-rose-900"
                    }`}
                  >
                    <ModeIcon modeId={mode.id} className="h-4 w-4" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-1">
                      <span className="truncate font-display text-sm font-bold text-zinc-900 dark:text-zinc-50">
                        {mode.name}
                      </span>
                      {isSelected ? (
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-zinc-950">
                          <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                        </span>
                      ) : needsMoreItems ? (
                        <span className="shrink-0 font-mono text-[9px] font-bold uppercase tracking-wider text-rose-700 dark:text-amber-400">
                          Min {mode.minItems}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-zinc-600 dark:text-zinc-400">
                      {mode.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
