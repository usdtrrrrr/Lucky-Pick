"use client";

import type { ModePickResult } from "@/types";

export interface TeamResultEntry {
  teamNumber: number;
  teamName: string;
  memberLabels: string[];
}

export function parseTeamMetadata(
  result: ModePickResult | null
): TeamResultEntry[] {
  const raw = result?.metadata?.teams;
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter(
    (entry): entry is TeamResultEntry =>
      typeof entry === "object" &&
      entry !== null &&
      typeof (entry as TeamResultEntry).teamName === "string" &&
      Array.isArray((entry as TeamResultEntry).memberLabels)
  );
}

export function buildPickCopyText(
  result: ModePickResult,
  teams: TeamResultEntry[]
): string {
  if (teams.length > 0) {
    return teams
      .map((team) => `${team.teamName}: ${team.memberLabels.join(", ")}`)
      .join("\n");
  }
  return result.selectedItems.map((item) => item.label).join(", ");
}

export function PickResultTeamGrid({ teams }: { teams: TeamResultEntry[] }) {
  return (
    <div className="grid max-h-72 gap-2.5 overflow-y-auto sm:grid-cols-2">
      {teams.map((team) => (
        <div
          key={team.teamNumber}
          className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950"
        >
          <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            {team.teamName}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            {team.memberLabels.join(", ")}
          </p>
        </div>
      ))}
    </div>
  );
}

interface PickDeleteConfirmBannerProps {
  poolName: string;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function PickDeleteConfirmBanner({
  poolName,
  isDeleting,
  onConfirm,
  onCancel,
}: PickDeleteConfirmBannerProps) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 dark:border-rose-900/60 dark:bg-rose-950/40">
      <span className="text-xs font-medium text-rose-700 dark:text-rose-300">
        Permanently remove winner from &ldquo;{poolName}&rdquo;?
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isDeleting}
          onClick={onConfirm}
          className="h-8 rounded-md bg-rose-600 px-3 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50 whitespace-nowrap"
        >
          {isDeleting ? "Removing..." : "Confirm delete"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="h-8 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 whitespace-nowrap dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
