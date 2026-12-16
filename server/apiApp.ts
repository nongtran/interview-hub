import express from "express";
import {
  DEFAULT_GEMINI_MODEL,
  askLessonTutor,
  evaluateInterviewFeedback,
  formatGeminiApiError,
  generateInterviewDebrief,
  generateInterviewHint,
  startInterviewSession,
  streamInterviewResponse,
} from "../src/lib/geminiService";

function getServerGeminiOptions() {
  return {
    apiKey: process.env.GEMINI_API_KEY || "",
    model: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
    isServer: true,
  };
}

export function createApiApp(): express.Express {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // Allow cross-origin requests (e.g., GitHub Pages frontend calling a Vercel backend)
  app.use("/api", (req, res, next) => {
    const allowedOrigin = process.env.CORS_ORIGIN || "*";
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });

  app.get("/api/health", (_req, res) => {
    const options = getServerGeminiOptions();
    const configured =
      Boolean(options.apiKey) && options.apiKey !== "MY_GEMINI_API_KEY";
    res.json({ ok: true, model: options.model, configured });
  });

  // 0. Quick concept clarification tutor inside Study Lessons
  app.post("/api/lessons/ask", async (req, res) => {
    try {
      const { lessonTitle, track, level, question } = req.body ?? {};
      const trimmed = String(question ?? "").trim();
      if (!trimmed) {
        res.status(400).json({ error: "Please enter a question to clarify." });
        return;
      }

      const result = await askLessonTutor(getServerGeminiOptions(), {
        lessonTitle,
        track,
        level,
        question: trimmed,
      });
      res.json(result);
    } catch (err) {
      const { status, message } = formatGeminiApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 1. Start a mock interview session or advance to a fresh question
  app.post("/api/interview/start", async (req, res) => {
    try {
      const result = await startInterviewSession(
        getServerGeminiOptions(),
        req.body ?? {}
      );
      res.json(result);
    } catch (err) {
      const { status, message } = formatGeminiApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 2. Stream real-time interviewer follow-up response (SSE)
  app.post("/api/interview/respond", async (req, res) => {
    try {
      const { transcript = [] } = req.body ?? {};
      if (!Array.isArray(transcript) || transcript.length === 0) {
        res.status(400).json({ error: "Transcript cannot be empty." });
        return;
      }

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders?.();

      for await (const chunk of streamInterviewResponse(
        getServerGeminiOptions(),
        req.body ?? {}
      )) {
        res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const { status, message } = formatGeminiApiError(err);
      if (!res.headersSent) {
        res.status(status).json({ error: message });
      } else {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      }
    }
  });

  // 3. Real-time structured rubric evaluation for the candidate's latest answer
  app.post("/api/interview/feedback", async (req, res) => {
    try {
      const feedback = await evaluateInterviewFeedback(
        getServerGeminiOptions(),
        req.body ?? {}
      );
      res.json(feedback);
    } catch (err) {
      const { status, message } = formatGeminiApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. Contextual Socratic hint without spoiling the answer
  app.post("/api/interview/hint", async (req, res) => {
    try {
      const result = await generateInterviewHint(
        getServerGeminiOptions(),
        req.body ?? {}
      );
      res.json(result);
    } catch (err) {
      const { status, message } = formatGeminiApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 5. End-of-session calibrated debrief report
  app.post("/api/interview/debrief", async (req, res) => {
    try {
      const debrief = await generateInterviewDebrief(
        getServerGeminiOptions(),
        req.body ?? {}
      );
      res.json(debrief);
    } catch (err) {
      const { status, message } = formatGeminiApiError(err);
      res.status(status).json({ error: message });
    }
  });

  return app;
}
