/**
 * Minimal in-memory sliding-window rate limiter.
 *
 * The chat endpoint spends real money (LLM tokens, and SMS via Prelude during
 * phone verification), so unauthenticated callers must not be able to invoke
 * it without limit. This limiter throttles requests per client IP.
 *
 * Limitation: state is per-process and not shared across instances, and the
 * client IP is taken from x-forwarded-for, which is trustworthy only when the
 * deployment platform sets it (Render/Vercel do). For production-grade
 * limiting, use a shared store (e.g. Redis) or an edge WAF.
 */

interface Window {
  timestamps: number[];
}

const windows = new Map<string, Window>();
const MAX_TRACKED_KEYS = 10_000;

const SWEEP_INTERVAL_MS = 60 * 1000;
let lastSweep = Date.now();

function sweep(windowMs: number): void {
  const now = Date.now();
  if (now - lastSweep < SWEEP_INTERVAL_MS) return;
  lastSweep = now;
  const cutoff = now - windowMs;
  for (const [key, win] of windows) {
    win.timestamps = win.timestamps.filter((t) => t > cutoff);
    if (win.timestamps.length === 0) windows.delete(key);
  }
  // Hard cap so a flood of unique keys cannot exhaust memory.
  if (windows.size > MAX_TRACKED_KEYS) windows.clear();
}

/**
 * Return true if the request is allowed (and record it), false if the caller
 * has exceeded `limit` requests within `windowMs`.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  sweep(windowMs);
  const now = Date.now();
  const cutoff = now - windowMs;
  const win = windows.get(key) ?? { timestamps: [] };
  win.timestamps = win.timestamps.filter((t) => t > cutoff);
  if (win.timestamps.length >= limit) {
    windows.set(key, win);
    return false;
  }
  win.timestamps.push(now);
  windows.set(key, win);
  return true;
}

/** Best-effort client IP extraction for rate limiting. */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return "unknown";
}
