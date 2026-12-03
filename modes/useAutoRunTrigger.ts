"use client";

import { useEffect, useRef } from "react";

export function useAutoRunTrigger(
  autoRunToken: number | undefined,
  onAutoRun: () => void
): void {
  const lastTokenRef = useRef<number | undefined>(autoRunToken);
  const onAutoRunRef = useRef(onAutoRun);

  useEffect(() => {
    onAutoRunRef.current = onAutoRun;
  }, [onAutoRun]);

  useEffect(() => {
    if (
      autoRunToken === undefined ||
      autoRunToken === lastTokenRef.current
    ) {
      return;
    }

    lastTokenRef.current = autoRunToken;
    const timer = setTimeout(() => {
      onAutoRunRef.current();
    }, 0);

    return () => {
      clearTimeout(timer);
    };
  }, [autoRunToken]);
}
