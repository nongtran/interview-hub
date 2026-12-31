import { Hono, type Context } from "hono";
import {
  DEFAULT_GEMINI_MODEL,
  askLessonTutor,
  evaluateInterviewFeedback,
  formatGeminiApiError,
  generateInterviewDebrief,
  generateInterviewHint,
  startInterviewSession,
  streamInterviewResponse,
  type GeminiClientOptions,
} from "../../src/lib/geminiService";
import { hashIp } from "../lib/crypto";
import {
  checkAndIncrementRateLimit,
  cleanupExpiredRecords,
} from "../lib/rateLimit";
import {
  askLessonSchema,
  debriefSchema,
  feedbackSchema,
  hintSchema,
  respondInterviewSchema,
  startInterviewSchema,
} from "../lib/validation";
import { getConfiguredProviders } from "./auth";
import type { AppEnv, HonoAppBindings } from "../types";

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function getWorkerGeminiOptions(env: AppEnv): GeminiClientOptions {
  return {
    apiKey: env.GEMINI_API_KEY || "",
    model: env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
    isServer: true,
  };
}

function getClientIp(c: Context<HonoAppBindings>): string {
  return (
    c.req.header("cf-connecting-ip") ||
    c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ||
    "127.0.0.1"
  );
}

async function enforceAiRateLimit(
  c: Context<HonoAppBindings>
): Promise<Response | null> {
  if (!c.env.DB) return null;

  const user = c.get("user");
  const limit = user
    ? Number(c.env.AI_USER_RATE_LIMIT_PER_HOUR) || 60
    : Number(c.env.AI_GUEST_RATE_LIMIT_PER_HOUR) || 15;

  let bucketKey: string;
  if (user) {
    bucketKey = `ai:user:${user.id}`;
  } else {
    const ip = getClientIp(c);
    const salt = c.env.IP_HASH_SALT || "caliber-default-ip-salt";
    const ipHash = await hashIp(ip, salt);
    bucketKey = `ai:guest:${ipHash}`;
  }

  const rl = await checkAndIncrementRateLimit(
    c.env.DB,
    bucketKey,
    limit,
    RATE_LIMIT_WINDOW_MS
  );

  c.header("X-RateLimit-Limit", String(rl.limit));
  c.header("X-RateLimit-Remaining", String(rl.remaining));
  c.header("X-RateLimit-Reset", String(Math.ceil(rl.resetAt / 1000)));

  // Probabilistic cleanup of expired records (~2% of requests)
  if (Math.random() < 0.02) {
    try {
      c.executionCtx.waitUntil(cleanupExpiredRecords(c.env.DB));
    } catch {
      // Ignore in unit test environments without ExecutionContext
    }
  }

  if (!rl.allowed) {
    c.header("Retry-After", String(rl.retryAfterSeconds));
    const hint = user
      ? "Wait for the hourly window to reset or add your own Gemini API key in AI Settings (BYOK)."
      : "Sign in for a 4x higher free quota, wait for the hourly reset, or add your own Gemini API key in AI Settings (BYOK).";
    return c.json(
      {
        error: `Hourly AI rate limit reached (${rl.limit}/hour). ${hint}`,
        code: "RATE_LIMITED",
        retryAfterSeconds: rl.retryAfterSeconds,
      },
      429
    );
  }

  return null;
}

export function createAiRoutes(): Hono<HonoAppBindings> {
  const app = new Hono<HonoAppBindings>();

  app.get("/health", async (c) => {
    const options = getWorkerGeminiOptions(c.env);
    const geminiConfigured =
      Boolean(options.apiKey) && options.apiKey !== "MY_GEMINI_API_KEY";

    let dbConnected = false;
    if (c.env.DB) {
      try {
        await c.env.DB.prepare("SELECT 1 AS ok").first();
        dbConnected = true;
      } catch {
        dbConnected = false;
      }
    }

    return c.json({
      ok: true,
      runtime: "cloudflare-workers",
      model: options.model,
      configured: geminiConfigured,
      dbConnected,
      providers: getConfiguredProviders(c.env),
    });
  });

  app.post("/lessons/ask", async (c) => {
    const rateLimited = await enforceAiRateLimit(c);
    if (rateLimited) return rateLimited;

    const body = await c.req.json().catch(() => null);
    const parsed = askLessonSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { error: parsed.error.issues[0]?.message || "Invalid request payload." },
        400
      );
    }

    try {
      const result = await askLessonTutor(
        getWorkerGeminiOptions(c.env),
        parsed.data
      );
      return c.json(result);
    } catch (err) {
      const { status, message } = formatGeminiApiError(err);
      return c.json({ error: message }, status as 400 | 403 | 429 | 500 | 503);
    }
  });

  app.post("/interview/start", async (c) => {
    const rateLimited = await enforceAiRateLimit(c);
    if (rateLimited) return rateLimited;

    const body = await c.req.json().catch(() => null);
    const parsed = startInterviewSchema.safeParse(body ?? {});
    if (!parsed.success) {
      return c.json({ error: "Invalid interview start parameters." }, 400);
    }

    try {
      const result = await startInterviewSession(
        getWorkerGeminiOptions(c.env),
        parsed.data
      );
      return c.json(result);
    } catch (err) {
      const { status, message } = formatGeminiApiError(err);
      return c.json({ error: message }, status as 400 | 403 | 429 | 500 | 503);
    }
  });

  app.post("/interview/respond", async (c) => {
    const rateLimited = await enforceAiRateLimit(c);
    if (rateLimited) return rateLimited;

    const body = await c.req.json().catch(() => null);
    const parsed = respondInterviewSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { error: parsed.error.issues[0]?.message || "Transcript cannot be empty." },
        400
      );
    }

    const options = getWorkerGeminiOptions(c.env);
    const payload = parsed.data;
    const textEncoder = new TextEncoder();

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of streamInterviewResponse(options, payload)) {
            controller.enqueue(
              textEncoder.encode(`data: ${JSON.stringify({ chunk })}\n\n`)
            );
          }
          controller.enqueue(
            textEncoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`)
          );
        } catch (err) {
          const { message } = formatGeminiApiError(err);
          controller.enqueue(
            textEncoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`)
          );
        } finally {
          controller.close();
        }
      },
    });

    const headers = new Headers(c.res.headers);
    headers.set("Content-Type", "text/event-stream; charset=utf-8");
    headers.set("Cache-Control", "no-cache, no-transform");
    headers.set("Connection", "keep-alive");

    return new Response(stream, { status: 200, headers });
  });

  app.post("/interview/feedback", async (c) => {
    const rateLimited = await enforceAiRateLimit(c);
    if (rateLimited) return rateLimited;

    const body = await c.req.json().catch(() => null);
    const parsed = feedbackSchema.safeParse(body ?? {});
    if (!parsed.success) {
      return c.json({ error: "Invalid feedback payload." }, 400);
    }

    try {
      const feedback = await evaluateInterviewFeedback(
        getWorkerGeminiOptions(c.env),
        parsed.data
      );
      return c.json(feedback);
    } catch (err) {
      const { status, message } = formatGeminiApiError(err);
      return c.json({ error: message }, status as 400 | 403 | 429 | 500 | 503);
    }
  });

  app.post("/interview/hint", async (c) => {
    const rateLimited = await enforceAiRateLimit(c);
    if (rateLimited) return rateLimited;

    const body = await c.req.json().catch(() => null);
    const parsed = hintSchema.safeParse(body ?? {});
    if (!parsed.success) {
      return c.json({ error: "Invalid hint payload." }, 400);
    }

    try {
      const result = await generateInterviewHint(
        getWorkerGeminiOptions(c.env),
        parsed.data
      );
      return c.json(result);
    } catch (err) {
      const { status, message } = formatGeminiApiError(err);
      return c.json({ error: message }, status as 400 | 403 | 429 | 500 | 503);
    }
  });

  app.post("/interview/debrief", async (c) => {
    const rateLimited = await enforceAiRateLimit(c);
    if (rateLimited) return rateLimited;

    const body = await c.req.json().catch(() => null);
    const parsed = debriefSchema.safeParse(body ?? {});
    if (!parsed.success) {
      return c.json({ error: "Invalid debrief payload." }, 400);
    }

    try {
      const debrief = await generateInterviewDebrief(
        getWorkerGeminiOptions(c.env),
        parsed.data
      );
      return c.json(debrief);
    } catch (err) {
      const { status, message } = formatGeminiApiError(err);
      return c.json({ error: message }, status as 400 | 403 | 429 | 500 | 503);
    }
  });

  return app;
}
