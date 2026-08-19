// Token Bucket & Sliding Window Rate Limiter for 20,000+ Concurrent Users

class SlidingWindowRateLimiter {
  constructor(windowSizeMs = 60000, maxRequestsPerWindow = 300) {
    this.requests = new Map();
    this.windowSizeMs = windowSizeMs;
    this.maxRequestsPerWindow = maxRequestsPerWindow;
  }

  check(identifier) {
    const now = Date.now();
    const windowStart = now - this.windowSizeMs;

    let userTimestamps = this.requests.get(identifier) || [];
    userTimestamps = userTimestamps.filter((ts) => ts > windowStart);

    const allowed = userTimestamps.length < this.maxRequestsPerWindow;

    if (allowed) {
      userTimestamps.push(now);
      this.requests.set(identifier, userTimestamps);
    }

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

  getActiveTrackedUsers() {
    return this.requests.size;
  }
}

export const rateLimiter = new SlidingWindowRateLimiter(60000, 300);
