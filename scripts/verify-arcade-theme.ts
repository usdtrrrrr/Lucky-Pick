import * as fs from "node:fs";
import * as path from "node:path";

function sRGBtoLinear(c: number): number {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function getRelativeLuminance(hex: string): number {
  const cleanHex = hex.replace("#", "");
  const r = parseInt(cleanHex.slice(0, 2), 16);
  const g = parseInt(cleanHex.slice(2, 4), 16);
  const b = parseInt(cleanHex.slice(4, 6), 16);
  return (
    0.2126 * sRGBtoLinear(r) +
    0.7152 * sRGBtoLinear(g) +
    0.0722 * sRGBtoLinear(b)
  );
}

function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

interface TokenPair {
  theme: "Day" | "Night";
  label: string;
  fgHex: string;
  bgHex: string;
}

const tokenPairs: TokenPair[] = [
  // Day Theme (Light)
  { theme: "Day", label: "Primary text on canvas", fgHex: "#18181b", bgHex: "#fff5f2" },
  { theme: "Day", label: "Muted text on canvas", fgHex: "#4b5563", bgHex: "#fff5f2" },
  { theme: "Day", label: "Primary text on surface card", fgHex: "#18181b", bgHex: "#ffffff" },
  { theme: "Day", label: "Muted text on surface card", fgHex: "#4b5563", bgHex: "#ffffff" },
  { theme: "Day", label: "White label on crimson cabinet button", fgHex: "#ffffff", bgHex: "#be123c" },
  { theme: "Day", label: "Text on dark ink deck panel", fgHex: "#fffbeb", bgHex: "#111322" },
  { theme: "Day", label: "Muted text on dark ink deck panel", fgHex: "#cbd5e1", bgHex: "#111322" },
  { theme: "Day", label: "Gold text on marquee / ink deck", fgHex: "#fde047", bgHex: "#09090b" },
  { theme: "Day", label: "Gold text on canvas", fgHex: "#92400e", bgHex: "#fff5f2" },
  { theme: "Day", label: "Ticket text on parchment", fgHex: "#18181b", bgHex: "#fffdf8" },

  // Night Theme (Dark)
  { theme: "Night", label: "Primary text on deep indigo canvas", fgHex: "#fffbeb", bgHex: "#080918" },
  { theme: "Night", label: "Muted text on deep indigo canvas", fgHex: "#cbd5e1", bgHex: "#080918" },
  { theme: "Night", label: "Primary text on surface card", fgHex: "#fffbeb", bgHex: "#121427" },
  { theme: "Night", label: "Muted text on surface card", fgHex: "#cbd5e1", bgHex: "#121427" },
  { theme: "Night", label: "White label on crimson cabinet button", fgHex: "#ffffff", bgHex: "#9f1239" },
  { theme: "Night", label: "Text on dark ink deck panel", fgHex: "#fffbeb", bgHex: "#0b0c16" },
  { theme: "Night", label: "Muted text on dark ink deck panel", fgHex: "#cbd5e1", bgHex: "#0b0c16" },
  { theme: "Night", label: "Gold text on marquee / ink deck", fgHex: "#fde047", bgHex: "#09090b" },
  { theme: "Night", label: "Gold label on surface card", fgHex: "#fde047", bgHex: "#121427" },
  { theme: "Night", label: "Ticket text on dark ticket panel", fgHex: "#fffbeb", bgHex: "#151726" },
];

console.log("=== ARCADE THEME WCAG CONTRAST VERIFICATION ===");
let allPassed = true;

for (const pair of tokenPairs) {
  const ratio = getContrastRatio(pair.fgHex, pair.bgHex);
  const passesAA = ratio >= 4.5;
  if (!passesAA) allPassed = false;
  const status = passesAA ? "PASS (AA)" : "FAIL";
  console.log(
    `[${status}] [${ratio.toFixed(2)}:1] [${pair.theme}] ${pair.label} (fg: ${pair.fgHex}, bg: ${pair.bgHex})`
  );
}

console.log(`\nOverall Contrast Check: ${allPassed ? "ALL PAIRS PASS WCAG AA (>= 4.5:1)" : "FAILED"}`);

console.log("\n=== VIETNAMESE SUBSET LOAD VERIFICATION ===");
const layoutPath = path.resolve(process.cwd(), "app/layout.tsx");
const layoutContent = fs.readFileSync(layoutPath, "utf-8");
const hasVietnameseSubset = layoutContent.includes('"vietnamese"');

if (hasVietnameseSubset) {
  console.log("PASS: Found 'vietnamese' subset in app/layout.tsx font configuration.");
  const matchedLines = layoutContent
    .split("\n")
    .filter((line) => line.includes("vietnamese") || line.includes("Baloo_2"));
  matchedLines.forEach((l) => console.log(`  > ${l.trim()}`));
} else {
  console.error("FAIL: 'vietnamese' subset NOT found in app/layout.tsx");
  process.exit(1);
}

if (!allPassed) {
  process.exit(1);
}
