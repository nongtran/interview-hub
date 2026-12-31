import { Hono } from "hono";
import {
  buildClearSessionCookie,
  buildSessionCookie,
  isSecureRequest,
  parseCookies,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
} from "../lib/cookies";
import {
  generatePkcePair,
  generateSecureToken,
  sha256Hex,
} from "../lib/crypto";
import type { AppEnv, AuthUser, HonoAppBindings } from "../types";

type OAuthProvider = "github" | "google";

const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

interface ProviderIdentity {
  providerAccountId: string;
  email: string | null;
  name: string;
  avatarUrl: string | null;
}

export function getConfiguredProviders(env: AppEnv): {
  github: boolean;
  google: boolean;
} {
  return {
    github: Boolean(env.GITHUB_CLIENT_ID?.trim() && env.GITHUB_CLIENT_SECRET?.trim()),
    google: Boolean(env.GOOGLE_CLIENT_ID?.trim() && env.GOOGLE_CLIENT_SECRET?.trim()),
  };
}

function sanitizeRedirectPath(raw: string | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

function appendQueryParam(path: string, key: string, value: string): string {
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
}

async function exchangeGitHubIdentity(
  env: AppEnv,
  code: string,
  codeVerifier: string,
  redirectUri: string
): Promise<ProviderIdentity> {
  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error(`GitHub token exchange failed (${tokenRes.status}).`);
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };
  if (!tokenData.access_token) {
    throw new Error(
      tokenData.error_description || tokenData.error || "Missing GitHub access token."
    );
  }

  const headers = {
    Authorization: `Bearer ${tokenData.access_token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "caliber-interview-hub",
  };

  const userRes = await fetch("https://api.github.com/user", { headers });
  if (!userRes.ok) {
    throw new Error(`GitHub profile fetch failed (${userRes.status}).`);
  }
  const profile = (await userRes.json()) as {
    id: number | string;
    login?: string;
    name?: string | null;
    email?: string | null;
    avatar_url?: string | null;
  };

  let verifiedEmail: string | null = profile.email ?? null;
  if (!verifiedEmail) {
    const emailRes = await fetch("https://api.github.com/user/emails", {
      headers,
    });
    if (emailRes.ok) {
      const emails = (await emailRes.json()) as Array<{
        email: string;
        primary: boolean;
        verified: boolean;
      }>;
      const primary = emails.find((e) => e.primary && e.verified);
      const anyVerified = emails.find((e) => e.verified);
      verifiedEmail = primary?.email ?? anyVerified?.email ?? null;
    }
  }

  return {
    providerAccountId: String(profile.id),
    email: verifiedEmail,
    name: profile.name?.trim() || profile.login || "GitHub Engineer",
    avatarUrl: profile.avatar_url ?? null,
  };
}

async function exchangeGoogleIdentity(
  env: AppEnv,
  code: string,
  codeVerifier: string,
  redirectUri: string
): Promise<ProviderIdentity> {
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID || "",
      client_secret: env.GOOGLE_CLIENT_SECRET || "",
      code,
      code_verifier: codeVerifier,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error(`Google token exchange failed (${tokenRes.status}).`);
  }

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };
  if (!tokenData.access_token) {
    throw new Error(
      tokenData.error_description || tokenData.error || "Missing Google access token."
    );
  }

  const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (!userRes.ok) {
    throw new Error(`Google profile fetch failed (${userRes.status}).`);
  }

  const profile = (await userRes.json()) as {
    sub: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };

  return {
    providerAccountId: String(profile.sub),
    email: profile.email_verified && profile.email ? profile.email : null,
    name: profile.name?.trim() || profile.email || "Google Engineer",
    avatarUrl: profile.picture ?? null,
  };
}

async function upsertOAuthUser(
  db: D1Database,
  provider: OAuthProvider,
  identity: ProviderIdentity
): Promise<AuthUser> {
  const now = Date.now();

  const existingLink = await db
    .prepare(
      `SELECT u.id, u.email, u.name, u.avatar_url
       FROM oauth_accounts oa
       INNER JOIN users u ON u.id = oa.user_id
       WHERE oa.provider = ?1 AND oa.provider_account_id = ?2
       LIMIT 1`
    )
    .bind(provider, identity.providerAccountId)
    .first<{
      id: string;
      email: string | null;
      name: string;
      avatar_url: string | null;
    }>();

  if (existingLink) {
    const nextEmail = identity.email ?? existingLink.email;
    const nextName = identity.name || existingLink.name;
    const nextAvatar = identity.avatarUrl ?? existingLink.avatar_url;
    await db
      .prepare(
        `UPDATE users SET email = ?1, name = ?2, avatar_url = ?3, updated_at = ?4 WHERE id = ?5`
      )
      .bind(nextEmail, nextName, nextAvatar, now, existingLink.id)
      .run();

    return {
      id: existingLink.id,
      email: nextEmail,
      name: nextName,
      avatarUrl: nextAvatar,
    };
  }

  let userId: string | null = null;
  if (identity.email) {
    const existingByEmail = await db
      .prepare("SELECT id FROM users WHERE LOWER(email) = LOWER(?1) LIMIT 1")
      .bind(identity.email)
      .first<{ id: string }>();
    if (existingByEmail) {
      userId = existingByEmail.id;
    }
  }

  if (!userId) {
    userId = crypto.randomUUID();
    await db
      .prepare(
        `INSERT INTO users (id, email, name, avatar_url, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)`
      )
      .bind(userId, identity.email, identity.name, identity.avatarUrl, now, now)
      .run();
  } else {
    await db
      .prepare(
        `UPDATE users SET name = COALESCE(NULLIF(?1, ''), name), avatar_url = COALESCE(?2, avatar_url), updated_at = ?3 WHERE id = ?4`
      )
      .bind(identity.name, identity.avatarUrl, now, userId)
      .run();
  }

  await db
    .prepare(
      `INSERT OR IGNORE INTO oauth_accounts (provider, provider_account_id, user_id, email, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5)`
    )
    .bind(provider, identity.providerAccountId, userId, identity.email, now)
    .run();

  return {
    id: userId,
    email: identity.email,
    name: identity.name,
    avatarUrl: identity.avatarUrl,
  };
}

export function createAuthRoutes(): Hono<HonoAppBindings> {
  const app = new Hono<HonoAppBindings>();

  app.get("/me", (c) => {
    const user = c.get("user");
    const providers = getConfiguredProviders(c.env);
    const guestPerHour = Number(c.env.AI_GUEST_RATE_LIMIT_PER_HOUR) || 15;
    const userPerHour = Number(c.env.AI_USER_RATE_LIMIT_PER_HOUR) || 60;

    return c.json({
      authenticated: Boolean(user),
      user,
      providers,
      limits: {
        guestPerHour,
        userPerHour,
      },
    });
  });

  app.get("/login/:provider", async (c) => {
    const rawProvider = c.req.param("provider");
    if (rawProvider !== "github" && rawProvider !== "google") {
      return c.json({ error: "Unsupported OAuth provider." }, 400);
    }
    const provider: OAuthProvider = rawProvider;
    const providers = getConfiguredProviders(c.env);
    const redirectTo = sanitizeRedirectPath(c.req.query("redirectTo"));

    if (!providers[provider]) {
      const acceptsHtml = (c.req.header("accept") || "").includes("text/html");
      if (acceptsHtml) {
        return c.redirect(
          appendQueryParam(redirectTo, "auth_error", `${provider}_not_configured`),
          302
        );
      }
      return c.json(
        {
          error: `${provider === "github" ? "GitHub" : "Google"} OAuth is not configured on this deployment yet.`,
        },
        503
      );
    }

    const origin = new URL(c.req.url).origin;
    const callbackUrl = `${origin}/api/auth/callback/${provider}`;
    const state = generateSecureToken(24);
    const { codeVerifier, codeChallenge } = await generatePkcePair();
    const expiresAt = Date.now() + OAUTH_STATE_TTL_MS;

    await c.env.DB.prepare(
      `INSERT INTO oauth_states (state, provider, code_verifier, redirect_to, expires_at)
       VALUES (?1, ?2, ?3, ?4, ?5)`
    )
      .bind(state, provider, codeVerifier, redirectTo, expiresAt)
      .run();

    if (provider === "github") {
      const params = new URLSearchParams({
        client_id: c.env.GITHUB_CLIENT_ID || "",
        redirect_uri: callbackUrl,
        scope: "read:user user:email",
        state,
        code_challenge: codeChallenge,
        code_challenge_method: "S256",
      });
      return c.redirect(
        `https://github.com/login/oauth/authorize?${params.toString()}`,
        302
      );
    }

    const params = new URLSearchParams({
      client_id: c.env.GOOGLE_CLIENT_ID || "",
      redirect_uri: callbackUrl,
      response_type: "code",
      scope: "openid email profile",
      state,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      prompt: "select_account",
    });
    return c.redirect(
      `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      302
    );
  });

  app.get("/callback/:provider", async (c) => {
    const rawProvider = c.req.param("provider");
    if (rawProvider !== "github" && rawProvider !== "google") {
      return c.redirect("/?auth_error=unsupported_provider", 302);
    }
    const provider: OAuthProvider = rawProvider;

    const oauthError = c.req.query("error");
    if (oauthError) {
      return c.redirect(
        appendQueryParam("/", "auth_error", oauthError),
        302
      );
    }

    const code = c.req.query("code");
    const state = c.req.query("state");
    if (!code || !state) {
      return c.redirect("/?auth_error=missing_oauth_params", 302);
    }

    const stateRow = await c.env.DB.prepare(
      `SELECT state, provider, code_verifier, redirect_to, expires_at
       FROM oauth_states
       WHERE state = ?1
       LIMIT 1`
    )
      .bind(state)
      .first<{
        state: string;
        provider: string;
        code_verifier: string;
        redirect_to: string;
        expires_at: number;
      }>();

    // Always consume state immediately (single-use CSRF token)
    await c.env.DB.prepare("DELETE FROM oauth_states WHERE state = ?1")
      .bind(state)
      .run();

    if (
      !stateRow ||
      stateRow.provider !== provider ||
      stateRow.expires_at <= Date.now()
    ) {
      return c.redirect("/?auth_error=invalid_or_expired_state", 302);
    }

    const redirectTo = sanitizeRedirectPath(stateRow.redirect_to);
    const origin = new URL(c.req.url).origin;
    const callbackUrl = `${origin}/api/auth/callback/${provider}`;

    try {
      const identity =
        provider === "github"
          ? await exchangeGitHubIdentity(
              c.env,
              code,
              stateRow.code_verifier,
              callbackUrl
            )
          : await exchangeGoogleIdentity(
              c.env,
              code,
              stateRow.code_verifier,
              callbackUrl
            );

      const user = await upsertOAuthUser(c.env.DB, provider, identity);

      const sessionToken = generateSecureToken(32);
      const tokenHash = await sha256Hex(sessionToken);
      const now = Date.now();
      const expiresAt = now + SESSION_TTL_SECONDS * 1000;
      const userAgent = (c.req.header("user-agent") || "").slice(0, 250);

      await c.env.DB.prepare(
        `INSERT INTO sessions (token_hash, user_id, expires_at, created_at, user_agent)
         VALUES (?1, ?2, ?3, ?4, ?5)`
      )
        .bind(tokenHash, user.id, expiresAt, now, userAgent)
        .run();

      const cookie = buildSessionCookie(
        sessionToken,
        SESSION_TTL_SECONDS,
        isSecureRequest(c.req.raw)
      );

      return new Response(null, {
        status: 302,
        headers: {
          Location: appendQueryParam(redirectTo, "auth", "success"),
          "Set-Cookie": cookie,
          "Cache-Control": "no-store",
        },
      });
    } catch (err) {
      console.error(
        JSON.stringify({
          message: "oauth_callback_failed",
          provider,
          requestId: c.get("requestId"),
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return c.redirect(
        appendQueryParam(redirectTo, "auth_error", "oauth_exchange_failed"),
        302
      );
    }
  });

  app.post("/logout", async (c) => {
    const cookies = parseCookies(c.req.header("cookie") ?? null);
    const rawToken = cookies[SESSION_COOKIE_NAME];
    if (rawToken && c.env.DB) {
      const tokenHash = await sha256Hex(rawToken);
      await c.env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?1")
        .bind(tokenHash)
        .run();
    }

    c.header("Set-Cookie", buildClearSessionCookie(isSecureRequest(c.req.raw)));
    return c.json({ ok: true });
  });

  return app;
}
