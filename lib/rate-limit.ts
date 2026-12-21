import { getDb } from './db';

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { ok: boolean; retryAfterSeconds: number; remaining: number } {
  const db = getDb();
  const now = Date.now();
  const row = db.prepare('SELECT count, reset_at FROM rate_limits WHERE key = ?').get(key) as
    | { count: number; reset_at: number }
    | undefined;

  if (!row || row.reset_at <= now) {
    db.prepare('INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, reset_at = excluded.reset_at').run(key, now + windowMs);
    return { ok: true, retryAfterSeconds: 0, remaining: limit - 1 };
  }

  if (row.count >= limit) {
    return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((row.reset_at - now) / 1000)), remaining: 0 };
  }

  db.prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?').run(key);
  return { ok: true, retryAfterSeconds: 0, remaining: limit - row.count - 1 };
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim().slice(0, 64);
  return (req.headers.get('x-real-ip') || 'local').slice(0, 64);
}
