import type express from 'express';

const PRIVATE_PROXY_SUBNETS = ['loopback', 'linklocal', 'uniquelocal'] as const;
const NAMED_PROXY_SUBNETS = new Set<string>(PRIVATE_PROXY_SUBNETS);
const IPV4_OR_CIDR_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?$/;
const IPV6_OR_CIDR_REGEX = /^[0-9a-fA-F:]+(?:\/\d{1,3})?$/;

/**
 * Normalizes Express client IP values (unwrapping IPv4-mapped IPv6 prefixes such as `::ffff:`)
 * so rate-limiter buckets remain consistent across dual-stack sockets.
 */
export function normalizeClientIp(rawIp: string | undefined): string {
  if (!rawIp) return 'unknown';
  const trimmed = rawIp.trim();
  if (!trimmed) return 'unknown';
  const v4MappedMatch = trimmed.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i);
  return v4MappedMatch ? v4MappedMatch[1] : trimmed;
}

/**
 * Resolves a safe Express `trust proxy` setting from `TRUST_PROXY`:
 * - Unset / empty / `private` / `default` / `true`: trusts only local/private proxy hops
 *   (`loopback`, `linklocal`, `uniquelocal`) so public callers cannot spoof `X-Forwarded-For`.
 * - `false` / `0` / `off` / `none`: disables proxy header trust completely.
 * - Positive integer `1..10`: explicit reverse-proxy hop count for known CDN/LB chains.
 * - Comma-separated IPs/CIDRs/named subnets: explicit allowlist.
 */
export function resolveTrustProxySetting(rawEnv?: string): boolean | number | string[] {
  const normalized = (rawEnv ?? '').trim();
  if (!normalized || /^(?:private|default|true)$/i.test(normalized)) {
    return [...PRIVATE_PROXY_SUBNETS];
  }
  if (/^(?:false|0|off|none)$/i.test(normalized)) {
    return false;
  }
  if (/^\d+$/.test(normalized)) {
    const hops = Number(normalized);
    if (Number.isInteger(hops) && hops >= 1 && hops <= 10) {
      return hops;
    }
    return [...PRIVATE_PROXY_SUBNETS];
  }
  const allowlist = normalized
    .split(',')
    .map((entry) => entry.trim())
    .filter(
      (entry) =>
        NAMED_PROXY_SUBNETS.has(entry.toLowerCase()) ||
        IPV4_OR_CIDR_REGEX.test(entry) ||
        (entry.includes(':') && IPV6_OR_CIDR_REGEX.test(entry))
    )
    .map((entry) => (NAMED_PROXY_SUBNETS.has(entry.toLowerCase()) ? entry.toLowerCase() : entry));

  return allowlist.length > 0 ? allowlist : [...PRIVATE_PROXY_SUBNETS];
}

export interface RateLimiterOptions {
  windowMs: number;
  max: number;
  maxBuckets?: number;
  sweepIntervalMs?: number;
}

export type SweepableRateLimiter = express.RequestHandler & {
  sweepExpired: (now?: number) => number;
  getBucketCount: () => number;
  stop: () => void;
};

/**
 * In-memory fixed-window rate limiter with bounded bucket growth and periodic `.unref()` expiry sweeps.
 */
export function createRateLimiter({
  windowMs,
  max,
  maxBuckets = 5000,
  sweepIntervalMs = Math.max(windowMs, 60_000),
}: RateLimiterOptions): SweepableRateLimiter {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  const sweepExpired = (now = Date.now()): number => {
    let removed = 0;
    for (const [key, bucket] of buckets.entries()) {
      if (now >= bucket.resetAt) {
        buckets.delete(key);
        removed += 1;
      }
    }
    return removed;
  };

  let timer: ReturnType<typeof setInterval> | null = null;
  if (sweepIntervalMs > 0 && Number.isFinite(sweepIntervalMs)) {
    timer = setInterval(() => {
      sweepExpired(Date.now());
    }, sweepIntervalMs);
    if (typeof timer.unref === 'function') {
      timer.unref();
    }
  }

  const handler: express.RequestHandler = (req, res, next) => {
    const now = Date.now();
    if (buckets.size > 1000) {
      sweepExpired(now);
    }
    while (buckets.size >= maxBuckets) {
      const oldestKey = buckets.keys().next().value;
      if (!oldestKey) break;
      buckets.delete(oldestKey);
    }

    const clientIp = normalizeClientIp(req.ip || req.socket?.remoteAddress);
    const existing = buckets.get(clientIp);

    if (!existing || now >= existing.resetAt) {
      if (existing) buckets.delete(clientIp);
      buckets.set(clientIp, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (existing.count >= max) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: 'Rate limit exceeded. Please retry shortly.',
        retryAfterSeconds: retryAfterSec,
      });
    }

    existing.count += 1;
    return next();
  };

  const augmented = handler as SweepableRateLimiter;
  augmented.sweepExpired = sweepExpired;
  augmented.getBucketCount = () => buckets.size;
  augmented.stop = () => {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };

  return augmented;
}

export interface AudioCacheEntry {
  base64Audio: string;
  mimeType: string;
  timestamp: number;
}

export interface BoundedTtlAudioCacheOptions {
  maxEntries?: number;
  ttlMs?: number;
  sweepIntervalMs?: number;
}

/**
 * Bounded LRU + TTL speech cache with periodic `.unref()` eviction sweeps.
 */
export class BoundedTtlAudioCache {
  private readonly entries = new Map<string, AudioCacheEntry>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor({
    maxEntries = 100,
    ttlMs = 60 * 60 * 1000,
    sweepIntervalMs = 10 * 60 * 1000,
  }: BoundedTtlAudioCacheOptions = {}) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
    if (sweepIntervalMs > 0 && Number.isFinite(sweepIntervalMs)) {
      this.timer = setInterval(() => {
        this.sweepExpired(Date.now());
      }, sweepIntervalMs);
      if (typeof this.timer.unref === 'function') {
        this.timer.unref();
      }
    }
  }

  get size(): number {
    return this.entries.size;
  }

  sweepExpired(now = Date.now()): number {
    let removed = 0;
    for (const [k, v] of this.entries.entries()) {
      if (now - v.timestamp > this.ttlMs) {
        this.entries.delete(k);
        removed += 1;
      }
    }
    return removed;
  }

  get(key: string, now = Date.now()): AudioCacheEntry | null {
    const entry = this.entries.get(key);
    if (!entry) return null;
    if (now - entry.timestamp > this.ttlMs) {
      this.entries.delete(key);
      return null;
    }
    // Refresh LRU order
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry;
  }

  set(key: string, entry: AudioCacheEntry, now = Date.now()): void {
    this.sweepExpired(now);
    if (this.entries.has(key)) {
      this.entries.delete(key);
    }
    while (this.entries.size >= this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;
      if (!oldestKey) break;
      this.entries.delete(oldestKey);
    }
    this.entries.set(key, entry);
  }

  clear(): void {
    this.entries.clear();
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
