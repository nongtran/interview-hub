import { Hono } from "hono";
import { attachAuthUser } from "./middleware/auth";
import { createAiRoutes } from "./routes/ai";
import { createAuthRoutes } from "./routes/auth";
import { createProgressRoutes } from "./routes/progress";
import type { HonoAppBindings } from "./types";

function resolveCorsOrigin(
  requestOrigin: string | undefined,
  configured: string | undefined
): { allowOrigin: string | null; allowCredentials: boolean } {
  if (!requestOrigin) {
    return { allowOrigin: null, allowCredentials: false };
  }
  const raw = (configured || "").trim();
  if (!raw) {
    return { allowOrigin: null, allowCredentials: false };
  }
  if (raw === "*") {
    return { allowOrigin: "*", allowCredentials: false };
  }
  const allowedList = raw
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  const normalizedReq = requestOrigin.replace(/\/+$/, "");
  if (allowedList.includes(normalizedReq)) {
    return { allowOrigin: requestOrigin, allowCredentials: true };
  }
  return { allowOrigin: null, allowCredentials: false };
}

export function createWorkerApp(): Hono<HonoAppBindings> {
  const app = new Hono<HonoAppBindings>();

  // Request ID, structured logging, CORS & security headers for /api/*
  app.use("/api/*", async (c, next) => {
    const startMs = Date.now();
    const requestId = crypto.randomUUID();
    c.set("requestId", requestId);

    const reqOrigin = c.req.header("origin");
    const { allowOrigin, allowCredentials } = resolveCorsOrigin(
      reqOrigin,
      c.env.CORS_ORIGIN
    );

    if (allowOrigin) {
      c.header("Access-Control-Allow-Origin", allowOrigin);
      c.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
      c.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
      if (allowCredentials) {
        c.header("Access-Control-Allow-Credentials", "true");
        c.header("Vary", "Origin");
      }
    }

    if (c.req.method === "OPTIONS") {
      return c.body(null, 204);
    }

    await next();

    c.header("X-Request-Id", requestId);
    c.header("X-Content-Type-Options", "nosniff");
    c.header("Referrer-Policy", "strict-origin-when-cross-origin");
    if (!c.res.headers.has("Cache-Control")) {
      c.header("Cache-Control", "no-store");
    }

    console.log(
      JSON.stringify({
        message: "api_request",
        requestId,
        method: c.req.method,
        path: new URL(c.req.url).pathname,
        status: c.res.status,
        durationMs: Date.now() - startMs,
        authenticated: Boolean(c.get("user")),
      })
    );
  });

  // Load HttpOnly session user on all API endpoints
  app.use("/api/*", attachAuthUser);

  // Mount modular route groups
  app.route("/api/auth", createAuthRoutes());
  app.route("/api", createProgressRoutes());
  app.route("/api", createAiRoutes());

  // Structured JSON 404 for unknown /api/* routes
  app.all("/api/*", (c) => {
    return c.json({ error: "API route not found." }, 404);
  });

  // Fallback to Cloudflare Static Assets when a non-/api route hits the Worker
  app.all("*", async (c) => {
    if (c.env.ASSETS) {
      return c.env.ASSETS.fetch(c.req.raw);
    }
    return c.text("Not Found", 404);
  });

  // Explicit global error handler (never passThroughOnException)
  app.onError((err, c) => {
    const requestId = c.get("requestId") || crypto.randomUUID();
    console.error(
      JSON.stringify({
        message: "worker_unhandled_error",
        requestId,
        path: new URL(c.req.url).pathname,
        error: err instanceof Error ? err.message : String(err),
      })
    );
    return c.json(
      { error: "Internal server error.", requestId },
      500
    );
  });

  return app;
}

const workerApp = createWorkerApp();

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    return workerApp.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
