import type { ModeOptions, ModePickResult, Pool, PoolItem } from "@/types";

export const TEAM_SPLITTER_MODE_ID = "team-splitter";
export const TEAM_SPLITTER_MIN_ITEMS = 4;
export const TEAM_COUNT_MIN = 2;
export const TEAM_COUNT_MAX = 8;

export const TEAM_COLORS: readonly string[] = [
  "#10b981",
  "#0ea5e9",
  "#f59e0b",
  "#e11d48",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#6366f1",
];

export interface TeamBucket {
  teamIndex: number;
  teamNumber: number;
  name: string;
  accentHex: string;
  members: PoolItem[];
}

export interface DealtCardStep {
  cardIndex: number;
  teamIndex: number;
  item: PoolItem;
}

export interface TeamSplitPlan {
  result: ModePickResult;
  teamCount: number;
  teams: TeamBucket[];
  dealOrder: DealtCardStep[];
}

export function secureRandomInt(
  maxExclusive: number,
  rng?: () => number
): number {
  if (maxExclusive <= 1) {
    return 0;
  }

  if (
    !rng &&
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.getRandomValues === "function"
  ) {
    const maxUint32 = 4294967296;
    const limit = maxUint32 - (maxUint32 % maxExclusive);
    const buffer = new Uint32Array(1);
    let value = 0;
    do {
      globalThis.crypto.getRandomValues(buffer);
      value = buffer[0];
    } while (value >= limit);
    return value % maxExclusive;
  }

  const unit = Math.min(Math.max((rng ?? Math.random)(), 0), 0.999999999999);
  return Math.floor(unit * maxExclusive);
}

export function shuffleItemsCrypto(
  items: PoolItem[],
  rng?: () => number
): PoolItem[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1, rng);
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

export function clampTeamCount(teamCount: number): number {
  const rounded = Math.round(teamCount);
  return Math.min(TEAM_COUNT_MAX, Math.max(TEAM_COUNT_MIN, rounded));
}

export function runTeamSplitter(
  pool: Pool,
  options?: ModeOptions,
  rng?: () => number
): ModePickResult {
  if (pool.items.length < TEAM_SPLITTER_MIN_ITEMS) {
    throw new Error(
      `Team Splitter requires at least ${TEAM_SPLITTER_MIN_ITEMS} items in pool "${pool.name}".`
    );
  }

  const teamCount = clampTeamCount(options?.teamCount ?? 2);
  const shuffled = shuffleItemsCrypto(pool.items, rng);

  const buckets: PoolItem[][] = Array.from({ length: teamCount }, () => []);
  shuffled.forEach((item, idx) => {
    buckets[idx % teamCount].push(item);
  });

  const equalProb = pool.items.length > 0 ? 1 / pool.items.length : 0;
  const probabilitiesByItemId: Record<string, number> = {};
  for (const item of pool.items) {
    probabilitiesByItemId[item.id] = equalProb;
  }

  const teamMetadata = buckets.map((members, teamIndex) => ({
    teamNumber: teamIndex + 1,
    teamName: `Team ${teamIndex + 1}`,
    memberIds: members.map((m) => m.id),
    memberLabels: members.map((m) => m.label),
  }));

  return {
    modeId: TEAM_SPLITTER_MODE_ID,
    poolId: pool.id,
    selectedItems: shuffled,
    totalWeight: pool.items.length,
    probabilitiesByItemId,
    executedAt: new Date().toISOString(),
    metadata: {
      ignoredWeights: true,
      teamCount,
      teams: teamMetadata,
    },
  };
}

export function createTeamSplitPlan(
  pool: Pool,
  teamCount = 2,
  rng?: () => number
): TeamSplitPlan {
  const normalizedCount = clampTeamCount(teamCount);
  const result = runTeamSplitter(pool, { teamCount: normalizedCount }, rng);
  const shuffled = result.selectedItems;

  const teams: TeamBucket[] = Array.from(
    { length: normalizedCount },
    (_, teamIndex) => ({
      teamIndex,
      teamNumber: teamIndex + 1,
      name: `Team ${teamIndex + 1}`,
      accentHex: TEAM_COLORS[teamIndex % TEAM_COLORS.length],
      members: [],
    })
  );

  const dealOrder: DealtCardStep[] = [];
  shuffled.forEach((item, cardIndex) => {
    const teamIndex = cardIndex % normalizedCount;
    teams[teamIndex].members.push(item);
    dealOrder.push({ cardIndex, teamIndex, item });
  });

  return {
    result,
    teamCount: normalizedCount,
    teams,
    dealOrder,
  };
}
