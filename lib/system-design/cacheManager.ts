// Enterprise LRU Cache & In-Memory Storage for High Scalability (20,000 Users)

export interface CacheStats {
  hits: number;
  misses: number;
  hitRatio: number;
  size: number;
  maxCapacity: number;
}

class LRUCache<T> {
  private cache: Map<string, { value: T; expiresAt: number }>;
  private capacity: number;
  private hits: number = 0;
  private misses: number = 0;

  constructor(capacity: number = 5000) {
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) {
      this.misses++;
      return null;
    }

    if (Date.now() > item.expiresAt) {
      this.cache.delete(key);
      this.misses++;
      return null;
    }

    // Refresh position for LRU
    this.cache.delete(key);
    this.cache.set(key, item);
    this.hits++;
    return item.value;
  }

  set(key: string, value: T, ttlMs: number = 600000): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // Evict oldest entry (first key in insertion order)
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) this.cache.delete(oldestKey);
    }

    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    });
  }

  getStats(): CacheStats {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      hitRatio: total === 0 ? 100 : Math.round((this.hits / total) * 1000) / 10,
      size: this.cache.size,
      maxCapacity: this.capacity,
    };
  }

  clear(): void {
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
  }
}

export const globalCache = new LRUCache<any>(10000);
