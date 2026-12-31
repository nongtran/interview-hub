import {
  DEFAULT_GEMINI_MODEL,
  askLessonTutor,
  evaluateInterviewFeedback,
  formatGeminiApiError,
  generateInterviewDebrief,
  generateInterviewHint,
  startInterviewSession,
  streamInterviewResponse,
  type AskLessonParams,
  type DebriefParams,
  type FeedbackParams,
  type HintParams,
  type RespondInterviewParams,
  type StartInterviewParams,
  type StartInterviewResult,
} from "../lib/geminiService";

const SETTINGS_STORAGE_KEY = "caliber_ai_settings_v1";

export interface AiClientSettings {
  apiKey: string;
  apiBaseUrl: string;
  model: string;
}

export type AiConnectionMode = "byok" | "remote-backend" | "same-origin";

const EMPTY_SETTINGS: AiClientSettings = {
  apiKey: "",
  apiBaseUrl: "",
  model: "",
};

export function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

export function loadAiSettings(): AiClientSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...EMPTY_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AiClientSettings>;
    return {
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : "",
      apiBaseUrl: typeof parsed.apiBaseUrl === "string" ? parsed.apiBaseUrl : "",
      model: typeof parsed.model === "string" ? parsed.model : "",
    };
  } catch {
    return { ...EMPTY_SETTINGS };
  }
}

export function saveAiSettings(settings: AiClientSettings): AiClientSettings {
  const cleaned: AiClientSettings = {
    apiKey: settings.apiKey.trim(),
    apiBaseUrl: normalizeBaseUrl(settings.apiBaseUrl),
    model: settings.model.trim(),
  };
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore storage quota errors
  }
  return cleaned;
}

export function clearAiSettings(): AiClientSettings {
  try {
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return { ...EMPTY_SETTINGS };
}

export function getEnvApiBaseUrl(): string {
  return normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL || "");
}

export function getEnvGeminiModel(): string {
  return (import.meta.env.VITE_GEMINI_MODEL || "").trim();
}

export function getActiveAiMode(
  settings: AiClientSettings = loadAiSettings()
): AiConnectionMode {
  if (settings.apiKey.trim()) {
    return "byok";
  }
  if (settings.apiBaseUrl.trim() || getEnvApiBaseUrl()) {
    return "remote-backend";
  }
  return "same-origin";
}

export function getEffectiveApiBaseUrl(settings: AiClientSettings): string {
  return normalizeBaseUrl(settings.apiBaseUrl || getEnvApiBaseUrl());
}

function getBrowserGeminiOptions(settings: AiClientSettings) {
  return {
    apiKey: settings.apiKey.trim(),
    model: settings.model.trim() || getEnvGeminiModel() || DEFAULT_GEMINI_MODEL,
    isServer: false,
  };
}

const STATIC_HOST_GUIDANCE =
  "No backend API was found on this host (for example, static GitHub Pages). Open AI Settings in the top bar to add your Gemini API key or connect a Cloudflare Workers backend URL.";

async function postJsonApi<T>(path: string, body: unknown): Promise<T> {
  const settings = loadAiSettings();
  const baseUrl = getEffectiveApiBaseUrl(settings);
  const url = `${baseUrl}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(
      baseUrl
        ? `Could not reach backend API at ${baseUrl}. Check the URL in AI Settings.`
        : STATIC_HOST_GUIDANCE
    );
  }

  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    if (res.status === 404 || res.status === 405 || contentType.includes("text/html")) {
      throw new Error(STATIC_HOST_GUIDANCE);
    }
    throw new Error(`Unexpected response (${res.status}) from ${path}.`);
  }

  const data = (await res.json()) as { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data as T;
}

export async function requestLessonAnswer(
  params: AskLessonParams
): Promise<{ answer: string }> {
  const settings = loadAiSettings();
  if (settings.apiKey.trim()) {
    try {
      return await askLessonTutor(getBrowserGeminiOptions(settings), params);
    } catch (err) {
      throw new Error(formatGeminiApiError(err).message);
    }
  }
  return postJsonApi<{ answer: string }>("/api/lessons/ask", params);
}

export async function requestStartInterview(
  params: StartInterviewParams
): Promise<StartInterviewResult> {
  const settings = loadAiSettings();
  if (settings.apiKey.trim()) {
    try {
      return await startInterviewSession(getBrowserGeminiOptions(settings), params);
    } catch (err) {
      throw new Error(formatGeminiApiError(err).message);
    }
  }
  return postJsonApi<StartInterviewResult>("/api/interview/start", params);
}

export async function requestInterviewFeedback(
  params: FeedbackParams
): Promise<Record<string, unknown>> {
  const settings = loadAiSettings();
  if (settings.apiKey.trim()) {
    try {
      return await evaluateInterviewFeedback(
        getBrowserGeminiOptions(settings),
        params
      );
    } catch (err) {
      throw new Error(formatGeminiApiError(err).message);
    }
  }
  return postJsonApi<Record<string, unknown>>("/api/interview/feedback", params);
}

export async function requestInterviewStream(
  params: RespondInterviewParams,
  onChunk: (chunk: string) => void
): Promise<void> {
  const settings = loadAiSettings();
  if (settings.apiKey.trim()) {
    try {
      for await (const chunk of streamInterviewResponse(
        getBrowserGeminiOptions(settings),
        params
      )) {
        onChunk(chunk);
      }
      return;
    } catch (err) {
      throw new Error(formatGeminiApiError(err).message);
    }
  }

  const baseUrl = getEffectiveApiBaseUrl(settings);
  const url = `${baseUrl}/api/interview/respond`;

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
  } catch {
    throw new Error(
      baseUrl
        ? `Could not reach backend API at ${baseUrl}. Check the URL in AI Settings.`
        : STATIC_HOST_GUIDANCE
    );
  }

  if (!res.ok) {
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(errData.error || "Failed to stream interviewer response.");
    }
    throw new Error(STATIC_HOST_GUIDANCE);
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("text/html")) {
    throw new Error(STATIC_HOST_GUIDANCE);
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error("Streaming response is not available.");
  }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const rawEvent of events) {
      const line = rawEvent.split("\n").find((l) => l.startsWith("data: "));
      if (!line) continue;
      const payload = JSON.parse(line.slice(6));
      if (payload.error) {
        throw new Error(payload.error);
      }
      if (payload.chunk) {
        onChunk(payload.chunk);
      }
    }
  }
}

export async function requestInterviewHint(
  params: HintParams
): Promise<{ hint: string }> {
  const settings = loadAiSettings();
  if (settings.apiKey.trim()) {
    try {
      return await generateInterviewHint(getBrowserGeminiOptions(settings), params);
    } catch (err) {
      throw new Error(formatGeminiApiError(err).message);
    }
  }
  return postJsonApi<{ hint: string }>("/api/interview/hint", params);
}

export async function requestInterviewDebrief(
  params: DebriefParams
): Promise<Record<string, unknown>> {
  const settings = loadAiSettings();
  if (settings.apiKey.trim()) {
    try {
      return await generateInterviewDebrief(
        getBrowserGeminiOptions(settings),
        params
      );
    } catch (err) {
      throw new Error(formatGeminiApiError(err).message);
    }
  }
  return postJsonApi<Record<string, unknown>>("/api/interview/debrief", params);
}
