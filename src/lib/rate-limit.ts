/**
 * In-memory rate limiter for API routes
 * Prevents brute force attacks on sensitive endpoints like login
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up expired entries every 5 minutes
const CLEANUP_INTERVAL = 5 * 60 * 1000;
let lastCleanup = Date.now();

function cleanup() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;
  lastCleanup = now;
  for (const [key, entry] of store.entries()) {
    if (entry.resetTime <= now) {
      store.delete(key);
    }
  }
}

export interface RateLimitConfig {
  /** Time window in milliseconds (default: 15 minutes) */
  windowMs?: number;
  /** Maximum requests per window (default: 5 for login, 100 for general) */
  maxRequests?: number;
  /** Custom identifier (default: IP from x-forwarded-for or request) */
  keyFn?: (request: Request) => string;
}

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetTime: number;
  retryAfter?: number; // seconds until reset if blocked
}

/**
 * Check rate limit for a request
 */
export function checkRateLimit(
  request: Request,
  config: RateLimitConfig = {}
): RateLimitResult {
  cleanup();

  const windowMs = config.windowMs ?? 15 * 60 * 1000; // 15 min default
  const maxRequests = config.maxRequests ?? 100;
  const identifier = config.keyFn ? config.keyFn(request) : getIdentifier(request);

  const now = Date.now();
  const existing = store.get(identifier);

  if (!existing || existing.resetTime <= now) {
    // New window
    store.set(identifier, {
      count: 1,
      resetTime: now + windowMs,
    });
    return {
      success: true,
      remaining: maxRequests - 1,
      resetTime: now + windowMs,
    };
  }

  if (existing.count >= maxRequests) {
    // Rate limited
    const retryAfter = Math.ceil((existing.resetTime - now) / 1000);
    return {
      success: false,
      remaining: 0,
      resetTime: existing.resetTime,
      retryAfter,
    };
  }

  // Increment count
  existing.count += 1;
  return {
    success: true,
    remaining: maxRequests - existing.count,
    resetTime: existing.resetTime,
  };
}

/**
 * Get client IP from request headers
 */
function getIdentifier(request: Request): string {
  // Try common headers first
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return `ip:${forwarded.split(',')[0].trim()}`;
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return `ip:${realIp}`;
  }
  // Fallback to a hash of user-agent + accept headers
  const ua = request.headers.get('user-agent') || 'unknown';
  return `ua:${ua.slice(0, 50)}`;
}

/**
 * Pre-configured rate limiters for common use cases
 */
export const rateLimiters = {
  /** Strict: 20 attempts per 15 minutes (for login) */
  login: (request: Request) =>
    checkRateLimit(request, { windowMs: 15 * 60 * 1000, maxRequests: 20 }),

  /** Medium: 20 requests per minute (for password reset) */
  passwordReset: (request: Request) =>
    checkRateLimit(request, { windowMs: 60 * 1000, maxRequests: 20 }),

  /** General: 100 requests per minute */
  general: (request: Request) =>
    checkRateLimit(request, { windowMs: 60 * 1000, maxRequests: 100 }),
};
