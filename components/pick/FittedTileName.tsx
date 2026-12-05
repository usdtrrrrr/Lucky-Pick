// components/pick/FittedTileName.tsx — Vietnamese-safe fitted multi-line tile label renderer
"use client";

import { useMemo } from "react";
import { fitLabelToTile, type FitLabelToTileOptions } from "@/lib/pick/tile-label-fit";

interface FittedTileNameProps {
  label: string;
  tileWidth: number;
  tileHeight: number;
  fitOptions?: FitLabelToTileOptions;
  className?: string;
}

export function FittedTileName({
  label,
  tileWidth,
  tileHeight,
  fitOptions,
  className = "",
}: FittedTileNameProps) {
  const fitted = useMemo(
    () => fitLabelToTile(label, tileWidth, tileHeight, fitOptions),
    [fitOptions, label, tileHeight, tileWidth]
  );

  return (
    <span
      style={{
        fontSize: `${fitted.fontSizePx}px`,
        lineHeight: fitted.lineHeight,
        paddingLeft: `${fitted.paddingX}px`,
        paddingRight: `${fitted.paddingX}px`,
      }}
      className={`flex w-full flex-col items-center justify-center py-0.5 text-center font-display font-bold tracking-tight ${className}`}
    >
      {fitted.lines.map((line, idx) => (
        <span key={`${idx}-${line}`} className="block max-w-full whitespace-nowrap">
          {line}
        </span>
      ))}
    </span>
  );
}
