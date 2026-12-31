import type { MiddlewareHandler } from "hono";
import { parseCookies, SESSION_COOKIE_NAME } from "../lib/cookies";
import { sha256Hex } from "../lib/crypto";
import type { AuthUser, HonoAppBindings } from "../types";

export const attachAuthUser: MiddlewareHandler<HonoAppBindings> = async (
  c,
  next
) => {
  c.set("user", null);

  const cookies = parseCookies(c.req.header("cookie") ?? null);
  const rawToken = cookies[SESSION_COOKIE_NAME];

  if (rawToken && c.env.DB) {
    try {
      const tokenHash = await sha256Hex(rawToken);
      const now = Date.now();
      const row = await c.env.DB.prepare(
        `SELECT u.id, u.email, u.name, u.avatar_url
         FROM sessions s
         INNER JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ?1 AND s.expires_at > ?2
         LIMIT 1`
      )
        .bind(tokenHash, now)
        .first<{
          id: string;
          email: string | null;
          name: string;
          avatar_url: string | null;
        }>();

      if (row) {
        const user: AuthUser = {
          id: row.id,
          email: row.email,
          name: row.name,
          avatarUrl: row.avatar_url,
        };
        c.set("user", user);
      }
    } catch (err) {
      console.error(
        JSON.stringify({
          message: "auth_session_lookup_failed",
          requestId: c.get("requestId"),
          error: err instanceof Error ? err.message : String(err),
        })
      );
    }
  }

  await next();
};

export const requireAuth: MiddlewareHandler<HonoAppBindings> = async (
  c,
  next
) => {
  const user = c.get("user");
  if (!user) {
    return c.json(
      { error: "Authentication required. Please sign in to sync your progress." },
      401
    );
  }
  await next();
};
