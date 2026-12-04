// modes/spin-wheel/spin-wheel-geometry.ts — Palette selection and SVG arc path geometry for Spin Wheel

const SLICE_PALETTE = [
  "fill-emerald-600 dark:fill-emerald-500",
  "fill-slate-700 dark:fill-slate-600",
  "fill-teal-600 dark:fill-teal-500",
  "fill-amber-600 dark:fill-amber-500",
  "fill-cyan-700 dark:fill-cyan-500",
  "fill-indigo-600 dark:fill-indigo-500",
  "fill-rose-600 dark:fill-rose-500",
  "fill-zinc-600 dark:fill-zinc-500",
] as const;

export function selectSliceFillClass(index: number, totalSlices: number): string {
  const paletteIndex = index % SLICE_PALETTE.length;
  if (
    totalSlices > 1 &&
    index === totalSlices - 1 &&
    paletteIndex === 0
  ) {
    return SLICE_PALETTE[1];
  }
  return SLICE_PALETTE[paletteIndex];
}

export function describeSlicePath(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  const startRad = ((startAngle - 90) * Math.PI) / 180;
  const endRad = ((endAngle - 90) * Math.PI) / 180;
  const x1 = cx + radius * Math.cos(startRad);
  const y1 = cy + radius * Math.sin(startRad);
  const x2 = cx + radius * Math.cos(endRad);
  const y2 = cy + radius * Math.sin(endRad);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return `M ${cx} ${cy} L ${x1.toFixed(3)} ${y1.toFixed(3)} A ${radius} ${radius} 0 ${largeArc} 1 ${x2.toFixed(3)} ${y2.toFixed(3)} Z`;
}
