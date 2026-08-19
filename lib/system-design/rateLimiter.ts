// Token Bucket & Sliding Window Rate Limiter for 20,000+ Concurrent Users

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetMs: number;
  activeUsersEstimate: number;
}

class SlidingWindowRateLimiter {
  private requests: Map<string, number[]>;
  private windowSizeMs: number;
  private maxRequestsPerWindow: number;

  constructor(windowSizeMs: number = 60000, maxRequestsPerWindow: number = 200) {
    this.requests = new Map();
    this.windowSizeMs = windowSizeMs;
    this.maxRequestsPerWindow = maxRequestsPerWindow;
  }

  check(identifier: string): RateLimitResult {
    const now = Date.now();
    const windowStart = now - this.windowSizeMs;

    let userTimestamps = this.requests.get(identifier) || [];
    // Filter timestamps within current window
    userTimestamps = userTimestamps.filter((ts) => ts > windowStart);

    const allowed = userTimestamps.length < this.maxRequestsPerWindow;

    if (allowed) {
      userTimestamps.push(now);
      this.requests.set(identifier, userTimestamps);
    }

    // Cleanup stale entries periodically
    if (this.requests.size > 50000) {
      for (const [key, timestamps] of this.requests.entries()) {
        const valid = timestamps.filter((ts) => ts > windowStart);
        if (valid.length === 0) {
          this.requests.delete(key);
        } else {
          this.requests.set(key, valid);
        }
      }
    }

    return {
      allowed,
      limit: this.maxRequestsPerWindow,
      remaining: Math.max(0, this.maxRequestsPerWindow - userTimestamps.length),
      resetMs: this.windowSizeMs - (now % this.windowSizeMs),
      activeUsersEstimate: this.requests.size,
    };
  }

  getActiveTrackedUsers(): number {
    return this.requests.size;
  }
}

export const rateLimiter = new SlidingWindowRateLimiter(60000, 300);
