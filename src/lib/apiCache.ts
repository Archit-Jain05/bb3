const cache = new Map<string, { data: any, timestamp: number }>();

/**
 * Gets data from the cache for a specific key if it's not stale.
 * @param key The unique identifier for the cached item.
 * @param ttl The Time-To-Live in milliseconds (e.g., 600000 for 10 minutes).
 * @returns The cached data or null if the data is not in the cache or is stale.
 */
export function getCache(key: string, ttl: number): any | null {
    const entry = cache.get(key);
    if (!entry) {
        // console.log(`CACHE MISS: Key "${key}" not found.`);
        return null; // Not in cache
    }

    const isStale = Date.now() - entry.timestamp > ttl;
    if (isStale) {
        console.log(`CACHE STALE: Key "${key}" has expired.`);
        cache.delete(key); // Remove stale entry
        return null;
    }

    // console.log(`CACHE HIT: Key "${key}" served from cache.`);
    return entry.data;
}

/**
 * Sets data in the cache for a specific key.
 * @param key The unique identifier for the item.
 * @param data The data to be cached.
 */
export function setCache(key: string, data: any) {
    // console.log(`CACHE SET: Key "${key}" is being cached.`);
    cache.set(key, { data, timestamp: Date.now() });
}

/**
 * Clears the entire cache. This is useful for forcing a full data refresh.
 */
export function clearAllCache() {
    cache.clear();
    // console.log("CACHE CLEAR: The entire API cache has been cleared.");
}
