// modes/spin-wheel/SpinWheelStand.tsx — Game-show pedestal stand and radial floor shadow behind the wheel
"use client";

export function SpinWheelStand() {
  return (
    <svg
      viewBox="0 0 320 350"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      {/* Soft floor drop shadow */}
      <ellipse
        cx="160"
        cy="336"
        rx="92"
        ry="11"
        fill="#09090b"
        fillOpacity="0.22"
      />
      {/* Twin metallic stand struts */}
      <path
        d="M118 332 L144 190 L154 190 L132 332 Z"
        fill="#52525b"
        stroke="#27272a"
        strokeWidth="1.2"
      />
      <path
        d="M202 332 L176 190 L166 190 L188 332 Z"
        fill="#52525b"
        stroke="#27272a"
        strokeWidth="1.2"
      />
      {/* Gold pedestal base */}
      <rect
        x="96"
        y="324"
        width="128"
        height="13"
        rx="6"
        fill="#b45309"
        stroke="#78350f"
        strokeWidth="1.5"
      />
      <rect x="106" y="326" width="108" height="3.5" rx="1.8" fill="#fde68a" fillOpacity="0.65" />
    </svg>
  );
}
