// scripts/verify-slot-machine-split.ts — Comprehensive verification for Vietnamese name splitting, slot reel parts, tease detection, and probability distributions
import { readFileSync } from "fs";
import { readdirSync } from "fs";
import { join } from "path";
import {
  isPersonNameList,
  joinVietnameseNameParts,
  splitVietnameseName,
} from "../lib/pick/vietnamese-name-splitter";
import {
  createSlotSpinPlan,
  runSlotMachine,
} from "../modes/slot-machine/slot-machine.logic";
import type { Pool, PoolItem } from "../types";

console.log("=== STARTING SLOT MACHINE SPLIT & NAME PARTS VERIFICATION ===");

// 1. Sample Vietnamese names verification
const sampleTestCases = [
  { raw: "Trần Anh", expectedSurname: "Trần", expectedMiddle: "", expectedGiven: "Anh" },
  { raw: "Nguyễn Văn Nam", expectedSurname: "Nguyễn", expectedMiddle: "Văn", expectedGiven: "Nam" },
  { raw: "Lê Thị Mai Lan", expectedSurname: "Lê", expectedMiddle: "Thị Mai", expectedGiven: "Lan" },
  { raw: "Âu Dương Phong", expectedSurname: "Âu Dương", expectedMiddle: "", expectedGiven: "Phong" },
  { raw: "Tôn Thất Bách", expectedSurname: "Tôn Thất", expectedMiddle: "", expectedGiven: "Bách" },
  { raw: "Đặng Trần Côn", expectedSurname: "Đặng Trần", expectedMiddle: "", expectedGiven: "Côn" },
  { raw: "Phan Chu Trinh", expectedSurname: "Phan", expectedMiddle: "Chu", expectedGiven: "Trinh" },
  { raw: "Vũ Hoàng Minh Quân", expectedSurname: "Vũ", expectedMiddle: "Hoàng Minh", expectedGiven: "Quân" },
];

console.log("\n[1] Testing sample name split & join invariants:");
for (const tc of sampleTestCases) {
  const parts = splitVietnameseName(tc.raw);
  if (parts.surname !== tc.expectedSurname) {
    throw new Error(`Surname mismatch for "${tc.raw}": expected "${tc.expectedSurname}", got "${parts.surname}"`);
  }
  if (parts.middleName !== tc.expectedMiddle) {
    throw new Error(`Middle mismatch for "${tc.raw}": expected "${tc.expectedMiddle}", got "${parts.middleName}"`);
  }
  if (parts.givenName !== tc.expectedGiven) {
    throw new Error(`Given mismatch for "${tc.raw}": expected "${tc.expectedGiven}", got "${parts.givenName}"`);
  }
  const joined = joinVietnameseNameParts(parts);
  if (joined !== tc.raw) {
    throw new Error(`Join mismatch for "${tc.raw}": got "${joined}"`);
  }
}
console.log(`✓ All ${sampleTestCases.length} sample name splits and joins passed perfectly.`);

// 2. 50-student pool join invariant (50/50 exact match)
const student50Names = [
  "Nguyễn An Bình", "Trần Bá Đạt", "Lê Bảo Châu", "Phạm Cẩm Tú", "Hoàng Đăng Khoa",
  "Huỳnh Đức Phúc", "Võ Gia Huy", "Phan Hải Đăng", "Vũ Hạo Nhiên", "Đặng Hữu Phước",
  "Bùi Khả Doanh", "Đỗ Khánh Linh", "Hồ Lam Giang", "Ngô Minh Anh", "Dương Minh Khang",
  "Lý Minh Triết", "Âu Dương Tùng", "Tôn Thất Hiếu", "Nguyễn Minh Đức", "Nguyễn Minh Hà",
  "Nguyễn Minh Tuấn", "Trần Nhật Minh", "Lê Như Quỳnh", "Phạm Phúc Lâm", "Hoàng Phương Thảo",
  "Huỳnh Quang Khải", "Võ Quốc Bảo", "Phan Quỳnh Nga", "Vũ Sơn Tùng", "Đặng Thái Dương",
  "Bùi Thành Đạt", "Đỗ Thiên Hương", "Hồ Thục Quyên", "Ngô Tiến Dũng", "Dương Trọng Nhân",
  "Lý Trúc Linh", "Trần Tuấn Kiệt", "Lê Tuyết Mai", "Phạm Uyên Thi", "Hoàng Văn Hùng",
  "Huỳnh Vĩnh Kỳ", "Võ Xuân Bách", "Phan Ý Nhi", "Vũ Yên Đan", "Đặng Ánh Dương",
  "Bùi Anh Thư", "Đỗ Bảo Long", "Hồ Công Danh", "Ngô Diễm My", "Dương Đức Trí"
];

console.log("\n[2] Testing 50-student list join invariant:");
if (student50Names.length !== 50) {
  throw new Error(`Expected exactly 50 student names, got ${student50Names.length}`);
}

let joinMatches = 0;
for (const name of student50Names) {
  const parts = splitVietnameseName(name);
  const joined = joinVietnameseNameParts(parts);
  if (joined === name) {
    joinMatches += 1;
  } else {
    throw new Error(`Student name invariant failed for "${name}": reconstructed "${joined}"`);
  }
}
console.log(`✓ 50-student join invariant: ${joinMatches}/50 exact matches (100.0%).`);

// 3. Auto-detection test
const studentItems: PoolItem[] = student50Names.map((name, i) => ({
  id: `s-${i + 1}`,
  label: name,
  weight: 1,
}));
const nonNameItems: PoolItem[] = [
  { id: "opt-1", label: "Giải nhất: iPhone 16", weight: 1 },
  { id: "opt-2", label: "Giải nhì: iPad Air", weight: 1 },
  { id: "opt-3", label: "Giải ba: AirPods Pro", weight: 1 },
  { id: "opt-4", label: "Giải khuyến khích: Voucher", weight: 1 },
];

console.log("\n[3] Testing person name list auto-detection:");
if (!isPersonNameList(studentItems)) {
  throw new Error("Failed to detect student names list as person name list!");
}
if (isPersonNameList(nonNameItems)) {
  throw new Error("Mistakenly identified prize items as person names!");
}
console.log("✓ Auto-detection: Student list identified as person names, prize list identified as non-names.");

// 4. 200 spins test landing on right parts and left-to-right stopping order
console.log("\n[4] Running 200 split-mode spins:");
const testPool: Pool = {
  id: "test-students-50",
  name: "Lớp 10A1 50 Học Sinh",
  ownerId: "system",
  items: studentItems,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

let teaseCount = 0;
for (let i = 0; i < 200; i += 1) {
  const plan = createSlotSpinPlan(testPool, [], false, "dramatic", true);
  if (!plan.isSplitMode) {
    throw new Error("Expected plan.isSplitMode to be true");
  }
  if (!plan.winnerParts) {
    throw new Error("Expected plan.winnerParts to be defined");
  }

  const winner = plan.result.selectedItems[0];
  const expectedParts = splitVietnameseName(winner.label);

  // Check Reel 0 (Họ)
  if (plan.reels[0].landingItem.label !== expectedParts.surname) {
    throw new Error(
      `Reel 0 landed on "${plan.reels[0].landingItem.label}" instead of surname "${expectedParts.surname}"`
    );
  }
  // Check Reel 1 (Tên đệm)
  const expectedMiddle = expectedParts.middleName || "—";
  if (plan.reels[1].landingItem.label !== expectedMiddle) {
    throw new Error(
      `Reel 1 landed on "${plan.reels[1].landingItem.label}" instead of middle "${expectedMiddle}"`
    );
  }
  // Check Reel 2 (Tên)
  if (plan.reels[2].landingItem.label !== expectedParts.givenName) {
    throw new Error(
      `Reel 2 landed on "${plan.reels[2].landingItem.label}" instead of given "${expectedParts.givenName}"`
    );
  }

  // Left-to-right stop order: reel 0 < reel 1 < reel 2
  const d0 = plan.reels[0].durationSeconds + plan.reels[0].startDelaySeconds;
  const d1 = plan.reels[1].durationSeconds + plan.reels[1].startDelaySeconds;
  const d2 = plan.reels[2].durationSeconds + plan.reels[2].startDelaySeconds;
  if (!(d0 < d1 && d1 < d2)) {
    throw new Error(`Stop order violated: d0=${d0}, d1=${d1}, d2=${d2}`);
  }

  if (plan.isTease) {
    teaseCount += 1;
  }
}
console.log(`✓ 200 spins verified: 100% landed on exact Họ, Tên đệm, Tên parts in left-to-right order.`);
console.log(`  (Tease beat triggered ${teaseCount}/200 times when competitor shared surname & middle).`);

// 5. 20,000 draws matching weights test
console.log("\n[5] Testing 20,000 draws for weighted odds accuracy:");
const weightedPool: Pool = {
  id: "weighted-test",
  name: "Weighted Pool",
  ownerId: "system",
  items: [
    { id: "w-1", label: "Nguyễn An", weight: 1 },  // 10%
    { id: "w-2", label: "Trần Bình", weight: 2 }, // 20%
    { id: "w-3", label: "Lê Cường", weight: 5 },  // 50%
    { id: "w-4", label: "Phạm Dũng", weight: 2 }, // 20%
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const drawCounts: Record<string, number> = { "w-1": 0, "w-2": 0, "w-3": 0, "w-4": 0 };
const totalDraws = 20000;

for (let i = 0; i < totalDraws; i += 1) {
  const res = runSlotMachine(weightedPool);
  const winId = res.selectedItems[0].id;
  drawCounts[winId] = (drawCounts[winId] ?? 0) + 1;
}

const expectedFreqs: Record<string, number> = {
  "w-1": 0.10,
  "w-2": 0.20,
  "w-3": 0.50,
  "w-4": 0.20,
};

for (const [id, expectedPct] of Object.entries(expectedFreqs)) {
  const actualCount = drawCounts[id];
  const actualPct = actualCount / totalDraws;
  const diffPct = Math.abs(actualPct - expectedPct);
  console.log(
    `  Item ${id}: expected ${(expectedPct * 100).toFixed(1)}%, actual ${(actualPct * 100).toFixed(2)}% (${actualCount}/${totalDraws}, diff: ${(diffPct * 100).toFixed(2)}%)`
  );
  if (diffPct > 0.015) {
    throw new Error(`Item ${id} probability deviation too high: ${diffPct} > 0.015`);
  }
}
console.log("✓ 20,000 draws match weighted odds within statistical tolerance (diff < 1.5%).");

// 6. Source file line count check (< 250 lines)
console.log("\n[6] Checking line counts for all slot machine source files (< 250 lines):");
const slotFiles = readdirSync(join(process.cwd(), "modes/slot-machine")).filter(
  (f) => f.endsWith(".ts") || f.endsWith(".tsx")
);
slotFiles.push("../../lib/pick/vietnamese-name-splitter.ts");

let maxLines = 0;
let maxFile = "";
for (const file of slotFiles) {
  const fullPath = file.startsWith("../../")
    ? join(process.cwd(), file.replace("../../", ""))
    : join(process.cwd(), "modes/slot-machine", file);
  const lines = readFileSync(fullPath, "utf-8").split("\n").length;
  if (lines > maxLines) {
    maxLines = lines;
    maxFile = file;
  }
  if (lines >= 250) {
    throw new Error(`File ${file} has ${lines} lines, exceeding the 250 line limit!`);
  }
  console.log(`  ${file.padEnd(35)}: ${lines} lines`);
}
console.log(`✓ All slot machine files are strictly < 250 lines (max: ${maxFile} with ${maxLines} lines).`);

console.log("\n=== ALL VERIFICATIONS PASSED SUCCESSFULLY ===");
