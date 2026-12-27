import { env } from './env.ts';

interface CacheEntry {
  value: string;
  expiresAt: number;
}

/**
 * Cache adapter supporting optional Redis REST-free/in-memory TTL caching.
 * If REDIS_URL is configured (or an Upstash/HTTP Redis proxy is attached),
 * callers can swap in a Redis client implementation; by default it keeps a
 * bounded in-memory TTL store so local demos and previews run with zero extra daemons.
 */
class CacheService {
  private memory = new Map<string, CacheEntry>();
  private readonly maxEntries = 500;
  readonly mode: 'redis-configured' | 'memory' = env.redisUrl ? 'redis-configured' : 'memory';

  get<T>(key: string): T | null {
    const entry = this.memory.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.memory.delete(key);
      return null;
    }
    try {
      return JSON.parse(entry.value) as T;
    } catch {
      this.memory.delete(key);
      return null;
    }
  }

  set<T>(key: string, value: T, ttlSeconds = 60): void {
    if (this.memory.size >= this.maxEntries) {
      const oldestKey = this.memory.keys().next().value;
      if (oldestKey !== undefined) {
        this.memory.delete(oldestKey);
      }
    }
    this.memory.set(key, {
      value: JSON.stringify(value),
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  invalidatePrefix(prefix: string): void {
    for (const key of this.memory.keys()) {
      if (key.startsWith(prefix)) {
        this.memory.delete(key);
      }
    }
  }

  clear(): void {
    this.memory.clear();
  }
}

export const cache = new CacheService();
