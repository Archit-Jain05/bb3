// Use a generic typed cache store
const cache = new Map<string, { data: unknown; timestamp: number }>();

/**
 * Gets data from the cache for a specific key if it's not stale.
 * @param key The unique identifier for the cached item.
 * @param ttl The Time-To-Live in milliseconds.
 * @returns The cached data typed as T, or null.
 */
export function getCache<T>(key: string, ttl: number): T | null {
  const entry = cache.get(key);
  if (!entry) return null;

  const isStale = Date.now() - entry.timestamp > ttl;
  if (isStale) {
    cache.delete(key);
    return null;
  }

  return entry.data as T;
}

/**
 * Sets data in the cache for a specific key.
 * @param key The unique identifier for the item.
 * @param data The data to be cached.
 */
export function setCache<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() });
}

/** Clears the entire cache. */
export function clearAllCache(): void {
  cache.clear();
}
