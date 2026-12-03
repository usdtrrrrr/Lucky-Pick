// hooks/useElementSize.ts — Responsive ResizeObserver hook for measuring available stage dimensions
"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export interface ElementSize {
  width: number;
  height: number;
}

export interface UseElementSizeResult<T extends HTMLElement> {
  ref: RefObject<T | null>;
  width: number;
  height: number;
}

export function useElementSize<T extends HTMLElement = HTMLDivElement>(
  fallbackWidth = 880,
  fallbackHeight = 420
): UseElementSizeResult<T> {
  const ref = useRef<T | null>(null);
  const [size, setSize] = useState<ElementSize>({
    width: fallbackWidth,
    height: fallbackHeight,
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const nextWidth = Math.floor(element.clientWidth);
      const nextHeight = Math.floor(element.clientHeight);
      if (nextWidth <= 0 || nextHeight <= 0) return;

      setSize((prev) =>
        prev.width === nextWidth && prev.height === nextHeight
          ? prev
          : { width: nextWidth, height: nextHeight }
      );
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, width: size.width, height: size.height };
}
