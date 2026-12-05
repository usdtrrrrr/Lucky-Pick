// lib/pick/vietnamese-name-splitter.ts — Pure Vietnamese name splitter (Họ, Tên đệm, Tên) with compound surnames and exact join invariant
import type { PoolItem } from "@/types";

export interface VietnameseNameParts {
  surname: string;
  middleName: string;
  givenName: string;
  raw: string;
}

export const KNOWN_COMPOUND_SURNAMES: readonly string[] = [
  "Công Tằng Tôn Nữ",
  "Âu Dương",
  "Bá Phước",
  "Tôn Thất",
  "Tôn Nữ",
  "Đặng Trần",
  "Đinh Lê",
  "Đoàn Nguyễn",
  "Dương Nguyễn",
  "Hoàng Công",
  "Lê Phạm",
  "Ngô Đình",
  "Nguyễn Đức",
  "Nguyễn Hữu",
  "Nguyễn Phước",
  "Phạm Đình",
  "Phan Trần",
  "Trần Đặng",
  "Trịnh Nguyễn",
  "Vũ Đình",
];

const COMMON_VIETNAMESE_SURNAMES = new Set([
  "nguyễn", "trần", "lê", "phạm", "hoàng", "huỳnh", "phan", "vũ", "võ", "đặng",
  "bùi", "đỗ", "hồ", "ngô", "dương", "lý", "đinh", "trịnh", "đào", "trương",
  "tạ", "mai", "chu", "tống", "âu dương", "tôn thất", "tôn nữ", "cao", "lưu",
  "thái", "lương", "vương", "triệu", "tăng", "quách", "hà", "hứa", "nghiêm",
]);

export function splitVietnameseName(rawLabel: string): VietnameseNameParts {
  const normalized = rawLabel.trim().replace(/\s+/g, " ");
  if (!normalized) {
    return { surname: "", middleName: "", givenName: "", raw: "" };
  }

  const words = normalized.split(" ");
  if (words.length === 1) {
    return { surname: words[0], middleName: "", givenName: "", raw: normalized };
  }

  // Check known compound surnames (longest match first)
  const lower = normalized.toLowerCase();
  for (const compound of KNOWN_COMPOUND_SURNAMES) {
    const compLower = compound.toLowerCase();
    if (lower === compLower) {
      return { surname: compound, middleName: "", givenName: "", raw: normalized };
    }
    if (lower.startsWith(`${compLower} `)) {
      const compWordCount = compound.split(" ").length;
      const actualCompound = words.slice(0, compWordCount).join(" ");
      const remainingWords = words.slice(compWordCount);
      if (remainingWords.length === 1) {
        return {
          surname: actualCompound,
          middleName: "",
          givenName: remainingWords[0],
          raw: normalized,
        };
      }
      return {
        surname: actualCompound,
        middleName: remainingWords.slice(0, -1).join(" "),
        givenName: remainingWords[remainingWords.length - 1],
        raw: normalized,
      };
    }
  }

  if (words.length === 2) {
    return {
      surname: words[0],
      middleName: "",
      givenName: words[1],
      raw: normalized,
    };
  }

  return {
    surname: words[0],
    middleName: words.slice(1, -1).join(" "),
    givenName: words[words.length - 1],
    raw: normalized,
  };
}

export function joinVietnameseNameParts(parts: VietnameseNameParts): string {
  return [parts.surname, parts.middleName, parts.givenName]
    .filter((part) => part.length > 0)
    .join(" ");
}

export function isPersonNameList(items: PoolItem[]): boolean {
  if (items.length < 2) return false;
  let matches = 0;
  for (const item of items) {
    const trimmed = item.label.trim();
    if (/[0-9:;!@#$%^&*()_+={}[\]|\\<>,.?/~`]/.test(trimmed)) {
      continue;
    }
    const parts = splitVietnameseName(trimmed);
    const surnameLower = parts.surname.toLowerCase();
    const wordCount = trimmed.split(/\s+/).length;
    if (wordCount >= 2 && wordCount <= 5) {
      if (COMMON_VIETNAMESE_SURNAMES.has(surnameLower)) {
        matches += 1;
      }
    }
  }
  return matches / items.length >= 0.5;
}
