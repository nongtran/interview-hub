import { Hono } from "hono";
import {
  mergeInterviewSessions,
  mergeUserProgress,
} from "../lib/progressMerge";
import {
  completedSessionSchema,
  mergeProgressSchema,
  userProgressSchema,
  type ValidatedCompletedSession,
  type ValidatedUserProgress,
} from "../lib/validation";
import { requireAuth } from "../middleware/auth";
import type { HonoAppBindings } from "../types";

const MAX_PROGRESS_JSON_BYTES = 512 * 1024; // 512 KB guard per user
const MAX_SESSION_JSON_BYTES = 256 * 1024; // 256 KB guard per session

async function loadCloudState(
  db: D1Database,
  userId: string
): Promise<{
  progress: ValidatedUserProgress | null;
  updatedAt: number | null;
  sessions: ValidatedCompletedSession[];
}> {
  const [progressRow, sessionsRes] = await Promise.all([
    db
      .prepare(
        "SELECT progress_json, updated_at FROM user_progress WHERE user_id = ?1 LIMIT 1"
      )
      .bind(userId)
      .first<{ progress_json: string; updated_at: number }>(),
    db
      .prepare(
        `SELECT payload_json FROM interview_sessions
         WHERE user_id = ?1
         ORDER BY completed_at DESC
         LIMIT 50`
      )
      .bind(userId)
      .all<{ payload_json: string }>(),
  ]);

  let progress: ValidatedUserProgress | null = null;
  if (progressRow?.progress_json) {
    try {
      const parsed = userProgressSchema.safeParse(
        JSON.parse(progressRow.progress_json)
      );
      if (parsed.success) {
        progress = parsed.data;
      }
    } catch {
      progress = null;
    }
  }

  const sessions: ValidatedCompletedSession[] = [];
  for (const row of sessionsRes.results ?? []) {
    try {
      const parsed = completedSessionSchema.safeParse(
        JSON.parse(row.payload_json)
      );
      if (parsed.success) {
        sessions.push(parsed.data);
      }
    } catch {
      // Skip malformed historical row
    }
  }

  return {
    progress,
    updatedAt: progressRow?.updated_at ?? null,
    sessions,
  };
}

export function createProgressRoutes(): Hono<HonoAppBindings> {
  const app = new Hono<HonoAppBindings>();
  app.use("/progress", requireAuth);
  app.use("/progress/*", requireAuth);
  app.use("/sessions/*", requireAuth);

  app.get("/progress", async (c) => {
    const user = c.get("user")!;
    const state = await loadCloudState(c.env.DB, user.id);
    return c.json(state);
  });

  app.put("/progress", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json().catch(() => null);
    const parsed = userProgressSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: "Invalid progress payload.",
          issues: parsed.error.issues.slice(0, 5),
        },
        400
      );
    }

    const serialized = JSON.stringify(parsed.data);
    if (serialized.length > MAX_PROGRESS_JSON_BYTES) {
      return c.json({ error: "Progress payload exceeds size limit." }, 413);
    }

    const now = Date.now();
    await c.env.DB.prepare(
      `INSERT INTO user_progress (user_id, schema_version, progress_json, xp, streak, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)
       ON CONFLICT(user_id) DO UPDATE SET
         schema_version = excluded.schema_version,
         progress_json = excluded.progress_json,
         xp = excluded.xp,
         streak = excluded.streak,
         updated_at = excluded.updated_at`
    )
      .bind(
        user.id,
        parsed.data.version,
        serialized,
        parsed.data.xp,
        parsed.data.streak,
        now
      )
      .run();

    return c.json({ ok: true, updatedAt: now });
  });

  app.post("/progress/merge", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json().catch(() => null);
    const parsed = mergeProgressSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          error: "Invalid merge payload.",
          issues: parsed.error.issues.slice(0, 5),
        },
        400
      );
    }

    const existing = await loadCloudState(c.env.DB, user.id);
    const mergedProgress = mergeUserProgress(
      existing.progress,
      parsed.data.progress
    );
    const mergedSessions = mergeInterviewSessions(
      existing.sessions,
      parsed.data.sessions
    );

    const serializedProgress = JSON.stringify(mergedProgress);
    if (serializedProgress.length > MAX_PROGRESS_JSON_BYTES) {
      return c.json({ error: "Merged progress exceeds size limit." }, 413);
    }

    const now = Date.now();
    const statements: D1PreparedStatement[] = [
      c.env.DB.prepare(
        `INSERT INTO user_progress (user_id, schema_version, progress_json, xp, streak, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6)
         ON CONFLICT(user_id) DO UPDATE SET
           schema_version = excluded.schema_version,
           progress_json = excluded.progress_json,
           xp = excluded.xp,
           streak = excluded.streak,
           updated_at = excluded.updated_at`
      ).bind(
        user.id,
        mergedProgress.version,
        serializedProgress,
        mergedProgress.xp,
        mergedProgress.streak,
        now
      ),
    ];

    const existingIds = new Set(existing.sessions.map((s) => s.id));
    for (const session of mergedSessions) {
      if (existingIds.has(session.id)) continue;
      const payload = JSON.stringify(session);
      if (payload.length > MAX_SESSION_JSON_BYTES) continue;
      statements.push(
        c.env.DB.prepare(
          `INSERT OR IGNORE INTO interview_sessions (
             id, user_id, track, level, question_title, subtopic, mode,
             overall_score, duration_seconds, completed_at, payload_json, created_at
           ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`
        ).bind(
          session.id,
          user.id,
          session.track,
          session.level,
          session.questionTitle,
          session.subtopic,
          session.mode ?? "ai-live",
          session.debrief.overallScore,
          session.durationSeconds,
          session.completedAt,
          payload,
          now
        )
      );
    }

    await c.env.DB.batch(statements);

    return c.json({
      progress: mergedProgress,
      sessions: mergedSessions,
      updatedAt: now,
    });
  });

  app.put("/sessions/:id", async (c) => {
    const user = c.get("user")!;
    const sessionId = c.req.param("id");
    const body = await c.req.json().catch(() => null);
    const parsed = completedSessionSchema.safeParse(body);

    if (!parsed.success) {
      return c.json(
        {
          error: "Invalid interview session payload.",
          issues: parsed.error.issues.slice(0, 5),
        },
        400
      );
    }

    if (parsed.data.id !== sessionId) {
      return c.json({ error: "Session ID mismatch." }, 400);
    }

    const payload = JSON.stringify(parsed.data);
    if (payload.length > MAX_SESSION_JSON_BYTES) {
      return c.json({ error: "Session payload exceeds size limit." }, 413);
    }

    // Prevent cross-tenant overwrite if another user already owns this ID
    const ownerRow = await c.env.DB.prepare(
      "SELECT user_id FROM interview_sessions WHERE id = ?1 LIMIT 1"
    )
      .bind(sessionId)
      .first<{ user_id: string }>();
    if (ownerRow && ownerRow.user_id !== user.id) {
      return c.json({ error: "Forbidden session ID." }, 403);
    }

    const now = Date.now();
    await c.env.DB.prepare(
      `INSERT INTO interview_sessions (
         id, user_id, track, level, question_title, subtopic, mode,
         overall_score, duration_seconds, completed_at, payload_json, created_at
       ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)
       ON CONFLICT(id) DO UPDATE SET
         track = excluded.track,
         level = excluded.level,
         question_title = excluded.question_title,
         subtopic = excluded.subtopic,
         mode = excluded.mode,
         overall_score = excluded.overall_score,
         duration_seconds = excluded.duration_seconds,
         completed_at = excluded.completed_at,
         payload_json = excluded.payload_json`
    )
      .bind(
        parsed.data.id,
        user.id,
        parsed.data.track,
        parsed.data.level,
        parsed.data.questionTitle,
        parsed.data.subtopic,
        parsed.data.mode ?? "ai-live",
        parsed.data.debrief.overallScore,
        parsed.data.durationSeconds,
        parsed.data.completedAt,
        payload,
        now
      )
      .run();

    return c.json({ ok: true, id: parsed.data.id });
  });

  app.delete("/sessions/:id", async (c) => {
    const user = c.get("user")!;
    const sessionId = c.req.param("id");
    await c.env.DB.prepare(
      "DELETE FROM interview_sessions WHERE id = ?1 AND user_id = ?2"
    )
      .bind(sessionId, user.id)
      .run();
    return c.json({ ok: true });
  });

  return app;
}
