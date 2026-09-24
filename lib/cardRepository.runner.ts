import type { CardRepository } from "@/lib/cardRepository.contract";

export type RepositoryOperation<T> = (repository: CardRepository) => Promise<T>;

export interface RepositoryRunnerOptions {
  /** Resolves the configured repository. Misconfiguration throws and is never masked by the fallback. */
  primary: () => Promise<CardRepository>;
  fallback: CardRepository;
  /** Only an explicit opt-in (CARD_REPOSITORY_FALLBACK=local) enables the fallback. */
  fallbackEnabled: () => boolean;
  onFallback?: (error: unknown) => void;
}

/**
 * Runs a read against the configured repository.
 *
 * Empty arrays and undefined records are valid results and are returned as-is:
 * an empty catalogue must surface as empty, never be papered over with local
 * data. The fallback is limited to thrown operational errors, and only when
 * explicitly enabled; otherwise the error propagates so callers can show a
 * failure state instead of a false zero-card state.
 */
export function createRepositoryRunner({ primary, fallback, fallbackEnabled, onFallback }: RepositoryRunnerOptions) {
  return async function run<T>(operation: RepositoryOperation<T>): Promise<T> {
    const repository = await primary();
    if (repository === fallback) return operation(repository);
    try {
      return await operation(repository);
    } catch (error) {
      if (!fallbackEnabled()) throw error;
      onFallback?.(error);
      return operation(fallback);
    }
  };
}
