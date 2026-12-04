// modes/plinko/PlinkoDiscChip.tsx — Glossy multi-ring Plinko disc chip SVG with specular highlight
"use client";

interface PlinkoDiscChipProps {
  radius: number;
  seedColor?: string;
}

export function PlinkoDiscChip({
  radius,
  seedColor = "#10b981",
}: PlinkoDiscChipProps) {
  const strokeW = Math.max(0.9, Math.min(2.2, radius * 0.24));

  return (
    <g>
      {/* Outer gold rim */}
      <circle
        cx={0}
        cy={0}
        r={radius}
        fill={seedColor}
        stroke="#fef08a"
        strokeWidth={strokeW}
      />
      {/* Concentric notched inner disc ring */}
      <circle
        cx={0}
        cy={0}
        r={Math.max(1.2, radius * 0.62)}
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.72"
        strokeWidth={Math.max(0.6, radius * 0.12)}
        strokeDasharray={`${(radius * 0.45).toFixed(1)} ${(radius * 0.3).toFixed(1)}`}
      />
      {/* Center glossy core dot */}
      <circle
        cx={0}
        cy={0}
        r={Math.max(0.8, radius * 0.26)}
        fill="#fef9c3"
      />
      {/* Top-left specular highlight */}
      <circle
        cx={-radius * 0.34}
        cy={-radius * 0.34}
        r={Math.max(0.7, radius * 0.22)}
        fill="#ffffff"
        fillOpacity="0.75"
      />
    </g>
  );
}
