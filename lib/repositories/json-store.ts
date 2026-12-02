export function cloneData<T>(value: T): T {
  return structuredClone(value);
}

export function createEntityId(prefix: string): string {
  const randomSuffix = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${randomSuffix}`;
}
