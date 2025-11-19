/**
 * LRU Cache Service for Performance Optimization
 * Caches pricing calculations and frequently accessed data
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

export class CacheService {
  private cache: Map<string, CacheEntry<any>>;
  private maxSize: number;
  private ttlMs: number;

  constructor(maxSize: number = 1000, ttlSeconds: number = 300) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.ttlMs = ttlSeconds * 1000;
  }

  /**
   * Get value from cache
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    // Move to end (LRU)
    this.cache.delete(key);
    this.cache.set(key, entry);

    return entry.value;
  }

  /**
   * Set value in cache
   */
  set<T>(key: string, value: T, customTtlSeconds?: number): void {
    // Remove oldest entry if at max size
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    const ttl = customTtlSeconds ? customTtlSeconds * 1000 : this.ttlMs;

    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttl,
    });
  }

  /**
   * Delete value from cache
   */
  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    size: number;
    maxSize: number;
    hitRate: number;
    memoryUsage: number;
  } {
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: this.hitCount / (this.hitCount + this.missCount) || 0,
      memoryUsage: this.estimateMemoryUsage(),
    };
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Get or set pattern (fetch from source if not in cache)
   */
  async getOrSet<T>(
    key: string,
    fetchFn: () => Promise<T>,
    customTtlSeconds?: number
  ): Promise<T> {
    // Try to get from cache
    const cached = this.get<T>(key);
    if (cached !== null) {
      this.hitCount++;
      return cached;
    }

    // Fetch from source
    this.missCount++;
    const value = await fetchFn();

    // Store in cache
    this.set(key, value, customTtlSeconds);

    return value;
  }

  /**
   * Clean up expired entries
   */
  cleanup(): number {
    const now = Date.now();
    let removed = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        removed++;
      }
    }

    return removed;
  }

  /**
   * Estimate memory usage (rough calculation)
   */
  private estimateMemoryUsage(): number {
    let size = 0;

    for (const [key, entry] of this.cache.entries()) {
      size += key.length * 2; // UTF-16 characters
      size += JSON.stringify(entry.value).length * 2;
      size += 8; // expiresAt timestamp
    }

    return size; // bytes
  }

  private hitCount = 0;
  private missCount = 0;
}

// Singleton instances for different cache types
export const priceCache = new CacheService(
  Number(process.env.CACHE_MAX_SIZE) || 1000,
  Number(process.env.CACHE_TTL_SECONDS) || 300
);

export const productCache = new CacheService(500, 120); // 2 minutes TTL

export const generalCache = new CacheService(1000, 300); // 5 minutes TTL

/**
 * Helper function to generate cache key for pricing
 */
export function getPriceCacheKey(boy: number, en: number, materyal: string): string {
  return `price:${boy}:${en}:${materyal}`;
}

/**
 * Helper function to generate cache key for product
 */
export function getProductCacheKey(config: {
  boy: number;
  en: number;
  materyal: string;
}): string {
  return `product:${config.boy}:${config.en}:${config.materyal}`;
}

/**
 * Start periodic cache cleanup
 */
export function startCacheCleanup(intervalMinutes: number = 5): NodeJS.Timeout {
  return setInterval(() => {
    const priceRemoved = priceCache.cleanup();
    const productRemoved = productCache.cleanup();
    const generalRemoved = generalCache.cleanup();

    console.log(
      `🧹 Cache cleanup: removed ${
        priceRemoved + productRemoved + generalRemoved
      } expired entries`
    );
  }, intervalMinutes * 60 * 1000);
}
