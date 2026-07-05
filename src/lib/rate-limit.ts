const counts = new Map<string, { count: number; resetAt: number }>();

const LIMIT = 20;
const WINDOW_MS = 60_000;

export function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = counts.get(ip);

  if (!entry || now >= entry.resetAt) {
    counts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }

  if (entry.count >= LIMIT) return false;

  entry.count++;
  return true;
}

setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of counts) {
    if (now >= entry.resetAt) counts.delete(ip);
  }
}, 5 * 60_000);
