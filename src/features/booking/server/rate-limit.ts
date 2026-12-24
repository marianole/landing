/**
 * In-memory rate limit: at most `limit` requests per key in a sliding `windowMs` window.
 * It lives in the server's memory, so it resets on each deploy and each server instance keeps
 * its own count (on Cloudflare, each isolate: a client can get up to `limit` per isolate). It's
 * a simple first barrier against spam, not an exact count; Turnstile is the main guard. Nothing
 * depends on it being shared between requests (docs/guardrails/codigo.md, Cloudflare hosting).
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>();

  return function allow(key: string, now = Date.now()): boolean {
    const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    // Drop stale keys now and then, so the map doesn't grow forever.
    if (hits.size > 5000) {
      for (const [k, times] of hits) {
        if (times.every((time) => now - time >= windowMs)) hits.delete(k);
      }
    }
    return true;
  };
}

/**
 * The client's IP as seen by the hosting proxy (Cloudflare).
 * Never the first entry of x-forwarded-for: the client can write it, so trusting it would let
 * anyone dodge the rate limit. In order: cf-connecting-ip (Cloudflare sets and overwrites it,
 * so it can't be faked behind Cloudflare), x-real-ip (set by a proxy), the last entry of
 * x-forwarded-for (the one the nearest proxy added), else "unknown".
 * If the hosting changes, check which header its proxy sets and overwrites.
 */
export function clientIp(headers: Headers): string {
  const cloudflare = headers.get("cf-connecting-ip")?.trim();
  if (cloudflare) return cloudflare;
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return forwarded || "unknown";
}
