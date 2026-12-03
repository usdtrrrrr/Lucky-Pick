"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UsePresentModeResult {
  stageRef: React.RefObject<HTMLDivElement | null>;
  isPresenting: boolean;
  enterPresent: () => Promise<void>;
  exitPresent: () => Promise<void>;
}

export function usePresentMode(): UsePresentModeResult {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [isPresenting, setIsPresenting] = useState(false);

  const exitPresent = useCallback(async () => {
    if (
      typeof document !== "undefined" &&
      document.fullscreenElement !== null &&
      typeof document.exitFullscreen === "function"
    ) {
      try {
        await document.exitFullscreen();
      } catch {
        // Ignore browser fullscreen exit rejections in restricted contexts.
      }
    }
    setIsPresenting(false);
  }, []);

  const enterPresent = useCallback(async () => {
    setIsPresenting(true);
    const target = stageRef.current;
    if (
      target &&
      typeof target.requestFullscreen === "function" &&
      document.fullscreenElement !== target
    ) {
      try {
        await target.requestFullscreen();
      } catch {
        // Fallback CSS fullscreen overlay remains active via isPresenting.
      }
    }
  }, []);

  useEffect(() => {
    function handleFullscreenChange() {
      if (document.fullscreenElement === null) {
        setIsPresenting(false);
      }
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    if (!isPresenting) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
          return;
        }
        void exitPresent();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [exitPresent, isPresenting]);

  return {
    stageRef,
    isPresenting,
    enterPresent,
    exitPresent,
  };
}
