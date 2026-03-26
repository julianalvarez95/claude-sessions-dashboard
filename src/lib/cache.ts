/**
 * In-memory parse cache keyed by a content fingerprint (file paths + mtimes).
 * TTL of 30 seconds prevents stale reads while limiting filesystem hits.
 * Note: In dev with HMR, module state may reset on hot reload — this is acceptable.
 */

const TTL_MS = 30_000;

type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

class ParseCache<T> {
  private store = new Map<string, CacheEntry<T>>();

  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: T): void {
    this.store.set(key, { value, expiresAt: Date.now() + TTL_MS });
  }

  clear(): void {
    this.store.clear();
  }
}

export const parseCache = new ParseCache<unknown>();

export function buildCacheKey(filePaths: string[], mtimes: number[]): string {
  const parts = filePaths.map((p, i) => `${p}:${mtimes[i]}`);
  return parts.join("|");
}
