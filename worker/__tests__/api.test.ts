import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createWorkerApp } from "../index";
import { SESSION_COOKIE_NAME } from "../lib/cookies";
import { sha256Hex } from "../lib/crypto";
import { mergeUserProgress } from "../lib/progressMerge";
import type { ValidatedCompletedSession, ValidatedUserProgress } from "../lib/validation";
import type { AppEnv } from "../types";

const MIGRATION_SQL = fs.readFileSync(
  path.resolve(process.cwd(), "migrations/0001_initial.sql"),
  "utf-8"
);

/**
 * Lightweight D1Database adapter backed by real in-memory SQLite (`node:sqlite`),
 * executing the real `migrations/0001_initial.sql` schema so SQL constraints,
 * ON CONFLICT DO UPDATE RETURNING, foreign keys, and indexes are verified faithfully.
 */
function createSqliteD1(): { db: D1Database; raw: DatabaseSync } {
  const raw = new DatabaseSync(":memory:");
  raw.exec("PRAGMA foreign_keys = ON;");
  raw.exec(MIGRATION_SQL);

  class FakePreparedStatement {
    private sql: string;
    private params: unknown[] = [];

    constructor(sql: string) {
      this.sql = sql;
    }

    bind(...values: unknown[]) {
      this.params = values;
      return this;
    }

    private compileSqlAndParams(): {
      sql: string;
      values: Array<string | number | Uint8Array | null>;
    } {
      const values: Array<string | number | Uint8Array | null> = [];
      let hasNumbered = false;
      const rewritten = this.sql.replace(/\?(\d+)/g, (_match, numStr: string) => {
        hasNumbered = true;
        const idx = Number(numStr) - 1;
        const val = this.params[idx];
        values.push(
          (val === undefined ? null : val) as string | number | Uint8Array | null
        );
        return "?";
      });
      if (hasNumbered) {
        return { sql: rewritten, values };
      }
      return {
        sql: this.sql,
        values: this.params.map((v) =>
          (v === undefined ? null : v) as string | number | Uint8Array | null
        ),
      };
    }

    async first<T = Record<string, unknown>>(colName?: string): Promise<T | null> {
      const { sql, values } = this.compileSqlAndParams();
      const stmt = raw.prepare(sql);
      const row = stmt.get(...values) as Record<string, unknown> | undefined;
      if (!row) return null;
      if (colName) return (row[colName] as T) ?? null;
      return { ...row } as T;
    }

    async all<T = Record<string, unknown>>() {
      const { sql, values } = this.compileSqlAndParams();
      const stmt = raw.prepare(sql);
      const rows = stmt.all(...values) as Array<Record<string, unknown>>;
      return {
        results: rows.map((r) => ({ ...r }) as T),
        success: true,
        meta: {},
      };
    }

    async run() {
      const { sql, values } = this.compileSqlAndParams();
      const stmt = raw.prepare(sql);
      const info = stmt.run(...values);
      return {
        results: [],
        success: true,
        meta: { changes: Number(info.changes) },
      };
    }
  }

  const db = {
    prepare(sql: string) {
      return new FakePreparedStatement(sql);
    },
    async batch(statements: FakePreparedStatement[]) {
      raw.exec("BEGIN");
      try {
        const results = [];
        for (const s of statements) {
          results.push(await s.run());
        }
        raw.exec("COMMIT");
        return results;
      } catch (err) {
        raw.exec("ROLLBACK");
        throw err;
      }
    },
  } as unknown as D1Database;

  return { db, raw };
}

function makeSampleProgress(
  overrides: Partial<ValidatedUserProgress> = {}
): ValidatedUserProgress {
  return {
    version: 2,
    xp: 250,
    dailyXp: 80,
    dailyGoal: 150,
    streak: 3,
    lastActiveDate: "2026-12-30",
    calibratedTier: "staff",
    calibrationCompleted: true,
    completedStages: {
      "stage-1": { stars: 3, bestScore: 95, completedAt: 1_700_000_000_000 },
    },
    completedLessonIds: ["lesson-1"],
    completedGuideIds: ["guide-1"],
    srsDeck: {
      "q-1": {
        questionId: "q-1",
        box: 2,
        nextReviewAt: 1_700_000_100_000,
        correctCount: 2,
        wrongCount: 0,
        lastReviewedAt: 1_700_000_000_000,
      },
    },
    questionNotes: { "q-1": "Mention idempotency keys" },
    badges: ["first-step"],
    quests: {
      date: "2026-12-30",
      items: [
        {
          id: "quest-stage",
          title: "Complete 1 Lesson",
          target: 1,
          progress: 1,
          xpReward: 40,
          claimed: true,
        },
      ],
    },
    settings: {
      darkMode: true,
      soundEnabled: true,
      freeExplore: true,
      showLeftSidebar: true,
      showRightSidebar: true,
    },
    ...overrides,
  };
}

function makeSampleSession(
  id = "session-1"
): ValidatedCompletedSession {
  return {
    id,
    track: "system-design",
    level: "advanced",
    questionTitle: "Design a Rate Limiter",
    subtopic: "Distributed Systems",
    completedAt: "2026-12-30T10:00:00.000Z",
    durationSeconds: 900,
    candidateTurns: 4,
    coveredConcepts: ["Token Bucket", "Redis Lua"],
    expectedConcepts: ["Token Bucket", "Redis Lua", "Fail Open"],
    transcript: [],
    turnFeedbacks: [],
    debrief: {
      calibration: "Staff L6",
      overallScore: 8.5,
      dimensionAverages: {
        accuracy: 9,
        depth: 8,
        clarity: 8.5,
        edgeCases: 8.5,
      },
      executiveSummary: "Strong distributed design.",
      topStrengths: ["Clear trade-off analysis"],
      studyPlan: [],
    },
    mode: "ai-live",
  };
}

describe("Caliber Cloudflare Worker API", () => {
  let db: D1Database;
  let env: AppEnv;
  let app: ReturnType<typeof createWorkerApp>;

  beforeEach(() => {
    const sqlite = createSqliteD1();
    db = sqlite.db;
    app = createWorkerApp();
    env = {
      DB: db,
      ASSETS: {
        fetch: async () => new Response("<html>SPA</html>", { status: 200 }),
      } as unknown as Fetcher,
      GEMINI_MODEL: "gemini-4-hydrogen",
      AI_GUEST_RATE_LIMIT_PER_HOUR: "2",
      AI_USER_RATE_LIMIT_PER_HOUR: "5",
      CORS_ORIGIN: "https://nongtran.github.io",
      IP_HASH_SALT: "test-salt",
      GITHUB_CLIENT_ID: "gh-id",
      GITHUB_CLIENT_SECRET: "gh-secret",
      GOOGLE_CLIENT_ID: "",
      GOOGLE_CLIENT_SECRET: "",
      GEMINI_API_KEY: "",
    };
  });

  async function seedAuthenticatedSession(userId = "user-1", email = "eng@example.com") {
    const now = Date.now();
    await db
      .prepare(
        "INSERT INTO users (id, email, name, avatar_url, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)"
      )
      .bind(userId, email, "Staff Engineer", "https://example.com/a.png", now, now)
      .run();

    const rawToken = `tok_${userId}_${crypto.randomUUID()}`;
    const tokenHash = await sha256Hex(rawToken);
    await db
      .prepare(
        "INSERT INTO sessions (token_hash, user_id, expires_at, created_at, user_agent) VALUES (?1, ?2, ?3, ?4, ?5)"
      )
      .bind(tokenHash, userId, now + 60_000, now, "vitest")
      .run();

    return `${SESSION_COOKIE_NAME}=${rawToken}`;
  }

  it("returns health status with D1 check, security headers, and CORS", async () => {
    const res = await app.request(
      "https://caliber.example.com/api/health",
      { headers: { Origin: "https://nongtran.github.io" } },
      env
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("access-control-allow-origin")).toBe(
      "https://nongtran.github.io"
    );
    expect(res.headers.get("access-control-allow-credentials")).toBe("true");

    const data = (await res.json()) as Record<string, unknown>;
    expect(data).toMatchObject({
      ok: true,
      runtime: "cloudflare-workers",
      dbConnected: true,
      configured: false,
      providers: { github: true, google: false },
    });
  });

  it("reports guest state on /api/auth/me and rejects unauthenticated progress access", async () => {
    const meRes = await app.request("https://caliber.example.com/api/auth/me", {}, env);
    expect(meRes.status).toBe(200);
    const me = (await meRes.json()) as Record<string, unknown>;
    expect(me.authenticated).toBe(false);
    expect(me.user).toBeNull();

    const progRes = await app.request(
      "https://caliber.example.com/api/progress",
      {},
      env
    );
    expect(progRes.status).toBe(401);
  });

  it("initiates GitHub OAuth with PKCE state stored in D1 and completes callback flow", async () => {
    const loginRes = await app.request(
      "https://caliber.example.com/api/auth/login/github?redirectTo=/lessons",
      {},
      env
    );
    expect(loginRes.status).toBe(302);
    const location = loginRes.headers.get("location") || "";
    const authUrl = new URL(location);
    expect(authUrl.origin).toBe("https://github.com");
    expect(authUrl.searchParams.get("code_challenge_method")).toBe("S256");
    const state = authUrl.searchParams.get("state");
    expect(state).toBeTruthy();

    // Mock GitHub token exchange + profile APIs
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ access_token: "gho_test" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 4242,
            login: "nongtran",
            name: "Nong Tran",
            email: "nong@example.com",
            avatar_url: "https://avatars.githubusercontent.com/u/4242",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

    try {
      const cbRes = await app.request(
        `https://caliber.example.com/api/auth/callback/github?code=abc123&state=${encodeURIComponent(state!)}`,
        {},
        env
      );
      expect(cbRes.status).toBe(302);
      expect(cbRes.headers.get("location")).toBe("/lessons?auth=success");
      const setCookie = cbRes.headers.get("set-cookie") || "";
      expect(setCookie).toContain(`${SESSION_COOKIE_NAME}=`);
      expect(setCookie).toContain("HttpOnly");
      expect(setCookie).toContain("Secure");

      const cookiePair = setCookie.split(";")[0];
      const meRes = await app.request(
        "https://caliber.example.com/api/auth/me",
        { headers: { Cookie: cookiePair } },
        env
      );
      const me = (await meRes.json()) as {
        authenticated: boolean;
        user: { name: string; email: string };
      };
      expect(me.authenticated).toBe(true);
      expect(me.user.name).toBe("Nong Tran");
      expect(me.user.email).toBe("nong@example.com");

      // Replaying the same OAuth state must fail (single-use CSRF token)
      const replayRes = await app.request(
        `https://caliber.example.com/api/auth/callback/github?code=abc123&state=${encodeURIComponent(state!)}`,
        {},
        env
      );
      expect(replayRes.status).toBe(302);
      expect(replayRes.headers.get("location")).toContain(
        "auth_error=invalid_or_expired_state"
      );

      // Logout revokes session in D1
      const logoutRes = await app.request(
        "https://caliber.example.com/api/auth/logout",
        { method: "POST", headers: { Cookie: cookiePair } },
        env
      );
      expect(logoutRes.status).toBe(200);

      const afterLogout = await app.request(
        "https://caliber.example.com/api/auth/me",
        { headers: { Cookie: cookiePair } },
        env
      );
      expect(((await afterLogout.json()) as { authenticated: boolean }).authenticated).toBe(
        false
      );
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it("syncs, merges progress, and isolates interview sessions per user in D1", async () => {
    const cookie1 = await seedAuthenticatedSession("user-1", "u1@example.com");
    const cookie2 = await seedAuthenticatedSession("user-2", "u2@example.com");

    const localProgress = makeSampleProgress({
      xp: 400,
      completedLessonIds: ["lesson-1", "lesson-2"],
    });
    const session1 = makeSampleSession("sess-1");

    const mergeRes = await app.request(
      "https://caliber.example.com/api/progress/merge",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookie1,
        },
        body: JSON.stringify({
          progress: localProgress,
          sessions: [session1],
        }),
      },
      env
    );
    expect(mergeRes.status).toBe(200);
    const merged = (await mergeRes.json()) as {
      progress: ValidatedUserProgress;
      sessions: ValidatedCompletedSession[];
    };
    expect(merged.progress.xp).toBe(400);
    expect(merged.sessions).toHaveLength(1);

    // User 2 cannot overwrite User 1's session ID
    const hijackRes = await app.request(
      "https://caliber.example.com/api/sessions/sess-1",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookie2,
        },
        body: JSON.stringify(session1),
      },
      env
    );
    expect(hijackRes.status).toBe(403);

    // User 1 can fetch and delete their own session
    const getRes = await app.request(
      "https://caliber.example.com/api/progress",
      { headers: { Cookie: cookie1 } },
      env
    );
    expect(getRes.status).toBe(200);
    const fetched = (await getRes.json()) as {
      progress: ValidatedUserProgress;
      sessions: ValidatedCompletedSession[];
    };
    expect(fetched.progress.completedLessonIds).toEqual(["lesson-1", "lesson-2"]);
    expect(fetched.sessions[0].id).toBe("sess-1");

    const delRes = await app.request(
      "https://caliber.example.com/api/sessions/sess-1",
      { method: "DELETE", headers: { Cookie: cookie1 } },
      env
    );
    expect(delRes.status).toBe(200);
  });

  it("enforces hybrid D1 rate limits on AI endpoints (guests vs signed-in users)", async () => {
    const reqInit = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "CF-Connecting-IP": "203.0.113.10",
      },
      body: JSON.stringify({ question: "" }), // Will fail validation after rate-limit check
    };

    // Guest limit is 2/hour in test env
    const r1 = await app.request("https://caliber.example.com/api/lessons/ask", reqInit, env);
    expect(r1.status).toBe(400);
    expect(r1.headers.get("x-ratelimit-limit")).toBe("2");
    expect(r1.headers.get("x-ratelimit-remaining")).toBe("1");

    const r2 = await app.request("https://caliber.example.com/api/lessons/ask", reqInit, env);
    expect(r2.status).toBe(400);
    expect(r2.headers.get("x-ratelimit-remaining")).toBe("0");

    const r3 = await app.request("https://caliber.example.com/api/lessons/ask", reqInit, env);
    expect(r3.status).toBe(429);
    expect(r3.headers.get("retry-after")).toBeTruthy();
    const errBody = (await r3.json()) as { code: string; error: string };
    expect(errBody.code).toBe("RATE_LIMITED");
    expect(errBody.error).toContain("Sign in");

    // Signed-in user gets their own higher quota (5/hour)
    const userCookie = await seedAuthenticatedSession("user-rl");
    const rAuth = await app.request(
      "https://caliber.example.com/api/lessons/ask",
      {
        ...reqInit,
        headers: {
          ...reqInit.headers,
          Cookie: userCookie,
        },
      },
      env
    );
    expect(rAuth.status).toBe(400);
    expect(rAuth.headers.get("x-ratelimit-limit")).toBe("5");
    expect(rAuth.headers.get("x-ratelimit-remaining")).toBe("4");
  });

  it("merges cloud and local progress without losing lessons, stages, or SRS box progress", () => {
    const cloud = makeSampleProgress({
      xp: 600,
      completedLessonIds: ["lesson-1", "lesson-cloud"],
      srsDeck: {
        "q-1": {
          questionId: "q-1",
          box: 4,
          nextReviewAt: 1_700_005_000_000,
          correctCount: 5,
          wrongCount: 1,
          lastReviewedAt: 1_700_001_000_000,
        },
      },
    });
    const local = makeSampleProgress({
      xp: 350,
      completedLessonIds: ["lesson-1", "lesson-local"],
      srsDeck: {
        "q-1": {
          questionId: "q-1",
          box: 2,
          nextReviewAt: 1_700_002_000_000,
          correctCount: 2,
          wrongCount: 0,
          lastReviewedAt: 1_700_000_000_000,
        },
        "q-local": {
          questionId: "q-local",
          box: 1,
          nextReviewAt: 1_700_000_500_000,
          correctCount: 0,
          wrongCount: 0,
          lastReviewedAt: 0,
        },
      },
    });

    const merged = mergeUserProgress(cloud, local);
    expect(merged.xp).toBe(600);
    expect(merged.completedLessonIds).toEqual(
      expect.arrayContaining(["lesson-1", "lesson-cloud", "lesson-local"])
    );
    expect(merged.srsDeck["q-1"].box).toBe(4);
    expect(merged.srsDeck["q-local"]).toBeDefined();
  });
});
