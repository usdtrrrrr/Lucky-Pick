import { JsonPickHistoryRepository } from "./json-pick-history.repository";
import { JsonPoolRepository } from "./json-pool.repository";
import type {
  RepositoryProvider,
  RepositoryRegistry,
} from "./repository.interface";

let cachedRegistry: RepositoryRegistry | null = null;
let activeProvider: RepositoryProvider | null = null;

function resolveProvider(explicitProvider?: RepositoryProvider): RepositoryProvider {
  if (explicitProvider) {
    return explicitProvider;
  }

  const configured = process.env.NEXT_PUBLIC_DATA_PROVIDER;
  if (configured === "supabase") {
    return "supabase";
  }

  return "json";
}

function createRegistry(provider: RepositoryProvider): RepositoryRegistry {
  if (provider === "supabase") {
    throw new Error(
      "Supabase repository adapter is not yet configured. Implement Supabase adapters in lib/repositories/ and register them here."
    );
  }

  return {
    pools: new JsonPoolRepository(),
    pickHistory: new JsonPickHistoryRepository(),
  };
}

export function getRepositories(
  provider?: RepositoryProvider
): RepositoryRegistry {
  const targetProvider = resolveProvider(provider);

  if (!cachedRegistry || activeProvider !== targetProvider) {
    cachedRegistry = createRegistry(targetProvider);
    activeProvider = targetProvider;
  }

  return cachedRegistry;
}

export function resetRepositories(): void {
  cachedRegistry = null;
  activeProvider = null;
}

export type {
  CrudRepository,
  PickHistoryRepository,
  PoolRepository,
  RepositoryProvider,
  RepositoryRegistry,
} from "./repository.interface";
