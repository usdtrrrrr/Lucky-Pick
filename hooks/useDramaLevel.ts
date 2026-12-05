// hooks/useDramaLevel.ts — Client hook exposing persisted Drama level and OS reduced-motion preference
"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useSyncExternalStore } from "react";
import {
  DEFAULT_DRAMA_LEVEL,
  readDramaLevelSnapshot,
  subscribeDramaLevel,
  writeDramaLevel,
  type DramaLevel,
} from "@/lib/pacing";

export interface UseDramaLevelResult {
  dramaLevel: DramaLevel;
  setDramaLevel: (level: DramaLevel) => void;
  prefersReducedMotion: boolean;
}

export function useDramaLevel(): UseDramaLevelResult {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dramaLevel = useSyncExternalStore<DramaLevel>(
    subscribeDramaLevel,
    readDramaLevelSnapshot,
    () => DEFAULT_DRAMA_LEVEL
  );

  const setDramaLevel = useCallback((level: DramaLevel) => {
    writeDramaLevel(level);
  }, []);

  return {
    dramaLevel,
    setDramaLevel,
    prefersReducedMotion,
  };
}
