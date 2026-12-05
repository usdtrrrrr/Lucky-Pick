// modes/usePacingSkip.ts — Hook binding active pick run skip callback to Space, Enter, and tap actions
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RunControlRegistration } from "@/components/pick/TopBarActionPortal";

export interface UsePacingSkipResult {
  isRunActive: boolean;
  registerRunControl: (control: RunControlRegistration | null) => void;
  triggerSkip: () => void;
}

export function usePacingSkip(): UsePacingSkipResult {
  const [isRunActive, setIsRunActive] = useState(false);
  const skipHandlerRef = useRef<(() => void) | null>(null);

  const registerRunControl = useCallback(
    (control: RunControlRegistration | null) => {
      if (!control || !control.isRunning) {
        skipHandlerRef.current = null;
        setIsRunActive(false);
        return;
      }
      skipHandlerRef.current = control.onSkip;
      setIsRunActive(true);
    },
    []
  );

  const triggerSkip = useCallback(() => {
    skipHandlerRef.current?.();
  }, []);

  useEffect(() => {
    if (!isRunActive) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== " " && event.key !== "Enter") return;

      const target = event.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (isEditable) return;

      const hasOpenDialog = document.querySelector('[role="dialog"]');
      if (hasOpenDialog) return;

      event.preventDefault();
      skipHandlerRef.current?.();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isRunActive]);

  return {
    isRunActive,
    registerRunControl,
    triggerSkip,
  };
}
