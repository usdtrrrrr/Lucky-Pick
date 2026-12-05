// scripts/verify/contrast-matrix.ts — Worst-case WCAG AA contrast ratio verification for Button, Chip, and Panel tokens in Day and Night themes
export {};

interface ColorRGB {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): ColorRGB {
  const clean = hex.replace("#", "");
  if (clean.length === 3) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  };
}

function srgbToLinear(c: number): number {
  const norm = c / 255;
  return norm <= 0.04045 ? norm / 12.92 : Math.pow((norm + 0.055) / 1.055, 2.4);
}

function getRelativeLuminance(rgb: ColorRGB): number {
  const r = srgbToLinear(rgb.r);
  const g = srgbToLinear(rgb.g);
  const b = srgbToLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function computeContrastRatio(hexFg: string, hexBg: string): number {
  const lum1 = getRelativeLuminance(hexToRgb(hexFg));
  const lum2 = getRelativeLuminance(hexToRgb(hexBg));
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

interface ContrastTarget {
  component: string;
  variant: string;
  theme: "day" | "night";
  type: "text" | "icon";
  fgName: string;
  fgHex: string;
  bgName: string;
  bgHex: string;
}

const MATRIX: ContrastTarget[] = [
  // Button variants - Day
  { component: "Button", variant: "primary", theme: "day", type: "text", fgName: "white", fgHex: "#ffffff", bgName: "rose-600", bgHex: "#e11d48" },
  { component: "Button", variant: "secondary", theme: "day", type: "text", fgName: "zinc-900", fgHex: "#18181b", bgName: "white", bgHex: "#ffffff" },
  { component: "Button", variant: "gold", theme: "day", type: "text", fgName: "zinc-950", fgHex: "#09090b", bgName: "amber-400", bgHex: "#fbbf24" },
  { component: "Button", variant: "ghost", theme: "day", type: "text", fgName: "rose-800", fgHex: "#9f1239", bgName: "page-floor", bgHex: "#ffece8" },
  { component: "Button", variant: "danger", theme: "day", type: "text", fgName: "white", fgHex: "#ffffff", bgName: "red-600", bgHex: "#dc2626" },

  // Button variants - Night
  { component: "Button", variant: "primary", theme: "night", type: "text", fgName: "white", fgHex: "#ffffff", bgName: "rose-600", bgHex: "#e11d48" },
  { component: "Button", variant: "secondary", theme: "night", type: "text", fgName: "cream (#fffbeb)", fgHex: "#fffbeb", bgName: "ink (#101222)", bgHex: "#101222" },
  { component: "Button", variant: "gold", theme: "night", type: "text", fgName: "zinc-950", fgHex: "#09090b", bgName: "amber-400", bgHex: "#fbbf24" },
  { component: "Button", variant: "ghost", theme: "night", type: "text", fgName: "rose-200", fgHex: "#fecdd3", bgName: "night-bg (#221226)", bgHex: "#221226" },
  { component: "Button", variant: "danger", theme: "night", type: "text", fgName: "white", fgHex: "#ffffff", bgName: "red-700", bgHex: "#b91c1c" },

  // Chip variants - Day
  { component: "Chip", variant: "default", theme: "day", type: "text", fgName: "zinc-800", fgHex: "#27272a", bgName: "white", bgHex: "#ffffff" },
  { component: "Chip", variant: "ticket", theme: "day", type: "text", fgName: "amber-950", fgHex: "#451a03", bgName: "amber-50", bgHex: "#fffbeb" },
  { component: "Chip", variant: "gold", theme: "day", type: "text", fgName: "amber-950", fgHex: "#451a03", bgName: "amber-300", bgHex: "#fcd34d" },
  { component: "Chip", variant: "crimson", theme: "day", type: "text", fgName: "white", fgHex: "#ffffff", bgName: "rose-700", bgHex: "#be123c" },
  { component: "Chip", variant: "ink", theme: "day", type: "text", fgName: "amber-300", fgHex: "#fcd34d", bgName: "zinc-950", bgHex: "#09090b" },

  // Chip variants - Night
  { component: "Chip", variant: "default", theme: "night", type: "text", fgName: "zinc-200", fgHex: "#e4e4e7", bgName: "zinc-900", bgHex: "#18181b" },
  { component: "Chip", variant: "ticket", theme: "night", type: "text", fgName: "amber-200", fgHex: "#fde68a", bgName: "amber-950 (#20121a)", bgHex: "#20121a" },
  { component: "Chip", variant: "gold", theme: "night", type: "text", fgName: "zinc-950", fgHex: "#09090b", bgName: "amber-400", bgHex: "#fbbf24" },
  { component: "Chip", variant: "crimson", theme: "night", type: "text", fgName: "white", fgHex: "#ffffff", bgName: "rose-800", bgHex: "#9f1239" },
  { component: "Chip", variant: "ink", theme: "night", type: "text", fgName: "amber-300", fgHex: "#fcd34d", bgName: "zinc-950", bgHex: "#09090b" },

  // Panel variants - Day
  { component: "Panel", variant: "cabinet", theme: "day", type: "text", fgName: "zinc-900", fgHex: "#18181b", bgName: "rose-tint (#fae7e6)", bgHex: "#fae7e6" },
  { component: "Panel", variant: "ink", theme: "day", type: "text", fgName: "zinc-100", fgHex: "#f4f4f5", bgName: "zinc-950", bgHex: "#09090b" },
  { component: "Panel", variant: "ticket", theme: "day", type: "text", fgName: "zinc-900", fgHex: "#18181b", bgName: "ticket-cream (#fffdf8)", bgHex: "#fffdf8" },
  { component: "Panel", variant: "glass", theme: "day", type: "text", fgName: "zinc-900", fgHex: "#18181b", bgName: "glass-white (#ffffff)", bgHex: "#ffffff" },
  { component: "Panel", variant: "card", theme: "day", type: "text", fgName: "zinc-900", fgHex: "#18181b", bgName: "card-white", bgHex: "#ffffff" },

  // Panel variants - Night
  { component: "Panel", variant: "cabinet", theme: "night", type: "text", fgName: "zinc-100", fgHex: "#f4f4f5", bgName: "night-rose (#140a1b)", bgHex: "#140a1b" },
  { component: "Panel", variant: "ink", theme: "night", type: "text", fgName: "zinc-100", fgHex: "#f4f4f5", bgName: "zinc-950", bgHex: "#09090b" },
  { component: "Panel", variant: "ticket", theme: "night", type: "text", fgName: "zinc-100", fgHex: "#f4f4f5", bgName: "ticket-night (#151726)", bgHex: "#151726" },
  { component: "Panel", variant: "glass", theme: "night", type: "text", fgName: "zinc-100", fgHex: "#f4f4f5", bgName: "glass-night (#151520)", bgHex: "#151520" },
  { component: "Panel", variant: "card", theme: "night", type: "text", fgName: "zinc-100", fgHex: "#f4f4f5", bgName: "card-night (#18181b)", bgHex: "#18181b" },

  // Icons - Theme Toggle & Chrome
  { component: "ThemeToggle", variant: "Day (Sun icon)", theme: "day", type: "icon", fgName: "amber-600", fgHex: "#d97706", bgName: "white", bgHex: "#ffffff" },
  { component: "ThemeToggle", variant: "Night (Moon icon)", theme: "night", type: "icon", fgName: "amber-300", fgHex: "#fcd34d", bgName: "ink (#101222)", bgHex: "#101222" },
  { component: "MarqueeBulb", variant: "Lit Bulb", theme: "night", type: "icon", fgName: "amber-200", fgHex: "#fde68a", bgName: "maroon-bg (#881337)", bgHex: "#881337" },
];

console.log("=== RUNNING WCAG AA CONTRAST RATIO VERIFICATION MATRIX ===");
console.log(`Checking ${MATRIX.length} component variants across Day and Night themes...\n`);

let passedCount = 0;
let failureCount = 0;

for (const item of MATRIX) {
  const ratio = computeContrastRatio(item.fgHex, item.bgHex);
  const minRequired = item.type === "text" ? 4.5 : 3.0;
  const isPass = ratio >= minRequired;

  const status = isPass ? "✓ PASS" : "✗ FAIL";
  const label = `[${item.theme.toUpperCase()}] ${item.component} (${item.variant}) [${item.type}]`;

  console.log(
    `${status} ${label.padEnd(46)} | ratio: ${ratio.toFixed(2)}:1 (min ${minRequired}:1) | ${item.fgName} on ${item.bgName}`
  );

  if (isPass) {
    passedCount += 1;
  } else {
    failureCount += 1;
  }
}

console.log(`\nResults: ${passedCount}/${MATRIX.length} passed.`);

if (failureCount > 0) {
  throw new Error(`Contrast verification failed: ${failureCount} tokens failed WCAG AA requirements!`);
}

console.log("=== ALL TOKENS MEET OR EXCEED WCAG AA CONTRAST RATIO STANDARDS ===");
