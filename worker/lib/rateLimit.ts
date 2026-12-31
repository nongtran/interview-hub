export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number; // epoch ms
  retryAfterSeconds: number;
}

export async function checkAndIncrementRateLimit(
  db: D1Database,
  bucketKey: string,
  limit: number,
  windowMs: number,
  now = Date.now()
): Promise<RateLimitResult> {
  const safeLimit = Math.max(1, Math.floor(limit));
  const nextResetAt = now + windowMs;

  const row = await db
    .prepare(
      `INSERT INTO rate_limits (bucket_key, count, reset_at)
       VALUES (?1, 1, ?2)
       ON CONFLICT(bucket_key) DO UPDATE SET
         count = CASE WHEN reset_at <= ?3 THEN 1 ELSE count + 1 END,
         reset_at = CASE WHEN reset_at <= ?3 THEN ?2 ELSE reset_at END
       RETURNING count, reset_at`
    )
    .bind(bucketKey, nextResetAt, now)
    .first<{ count: number; reset_at: number }>();

  const count = row?.count ?? 1;
  const resetAt = row?.reset_at ?? nextResetAt;
  const allowed = count <= safeLimit;
  const remaining = Math.max(0, safeLimit - count);
  const retryAfterSeconds = allowed
    ? 0
    : Math.max(1, Math.ceil((resetAt - now) / 1000));

  return {
    allowed,
    limit: safeLimit,
    remaining,
    resetAt,
    retryAfterSeconds,
  };
}

export async function cleanupExpiredRecords(
  db: D1Database,
  now = Date.now()
): Promise<void> {
  await db.batch([
    db.prepare("DELETE FROM rate_limits WHERE reset_at <= ?1").bind(now),
    db.prepare("DELETE FROM sessions WHERE expires_at <= ?1").bind(now),
    db.prepare("DELETE FROM oauth_states WHERE expires_at <= ?1").bind(now),
  ]);
}
