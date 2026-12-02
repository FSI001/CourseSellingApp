const recent = new Map<string, number[]>();

/**
 * Simple in-process rate limit for public submissions. The app is a small
 * site, and the map is per server instance; enough to blunt the obvious abuse
 * of the contact and sign-up forms.
 */
export function rateLimited(key: string, limit = 3, windowMs = 60_000) {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((time) => now - time < windowMs);
  hits.push(now);
  recent.set(key, hits);
  if (recent.size > 500) {
    for (const [entry, times] of recent) {
      if (times.every((time) => now - time > windowMs)) recent.delete(entry);
    }
  }
  return hits.length > limit;
}
