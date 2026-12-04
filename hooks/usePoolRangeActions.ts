"use client";

import { useCallback, type Dispatch, type SetStateAction } from "react";
import { getRepositories } from "@/lib/repositories";
import type { Pool, RangePoolConfig } from "@/types";

export function usePoolRangeActions(
  ownerId: string,
  setPools: Dispatch<SetStateAction<Pool[]>>,
  setError: Dispatch<SetStateAction<string | null>>
) {
  const createRangePool = useCallback(
    async (
      name: string,
      range: RangePoolConfig,
      description?: string
    ): Promise<Pool | null> => {
      const trimmedName = name.trim();
      if (!trimmedName) return null;
      try {
        setError(null);
        const created = await getRepositories().pools.create({
          ownerId,
          name: trimmedName,
          description: description?.trim() || undefined,
          kind: "range",
          range,
          items: [],
        });
        setPools((prev) => [...prev, created]);
        return created;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to create number range."
        );
        return null;
      }
    },
    [ownerId, setError, setPools]
  );

  const updateRangePool = useCallback(
    async (
      id: string,
      range: RangePoolConfig,
      name?: string,
      description?: string
    ): Promise<Pool | null> => {
      try {
        setError(null);
        const updated = await getRepositories().pools.update(id, {
          kind: "range",
          range,
          ...(name?.trim() ? { name: name.trim() } : {}),
          ...(description !== undefined
            ? { description: description.trim() || undefined }
            : {}),
        });
        if (!updated) return null;
        setPools((prev) => prev.map((pool) => (pool.id === id ? updated : pool)));
        return updated;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to update number range."
        );
        return null;
      }
    },
    [setError, setPools]
  );

  const renamePool = useCallback(
    async (id: string, name: string, description?: string): Promise<Pool | null> => {
      const trimmedName = name.trim();
      if (!trimmedName) return null;
      try {
        setError(null);
        const updated = await getRepositories().pools.update(id, {
          name: trimmedName,
          ...(description !== undefined
            ? { description: description.trim() || undefined }
            : {}),
        });
        if (!updated) return null;
        setPools((prev) => prev.map((pool) => (pool.id === id ? updated : pool)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to rename list.");
        return null;
      }
    },
    [setError, setPools]
  );

  const deletePool = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        setError(null);
        const deleted = await getRepositories().pools.delete(id);
        if (deleted) {
          setPools((prev) => prev.filter((pool) => pool.id !== id));
        }
        return deleted;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete list.");
        return false;
      }
    },
    [setError, setPools]
  );

  return { createRangePool, updateRangePool, renamePool, deletePool };
}
