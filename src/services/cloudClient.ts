import type { CompletedSession, UserProgress } from "../types/interview";
import { getEffectiveApiBaseUrl, loadAiSettings } from "./aiClient";

export interface CloudUser {
  id: string;
  email: string | null;
  name: string;
  avatarUrl: string | null;
}

export interface AuthMeResponse {
  backendAvailable: boolean;
  authenticated: boolean;
  user: CloudUser | null;
  providers: {
    github: boolean;
    google: boolean;
  };
  limits: {
    guestPerHour: number;
    userPerHour: number;
  };
}

function getApiBase(): string {
  return getEffectiveApiBaseUrl(loadAiSettings());
}

export async function fetchAuthMe(): Promise<AuthMeResponse> {
  const fallback: AuthMeResponse = {
    backendAvailable: false,
    authenticated: false,
    user: null,
    providers: { github: false, google: false },
    limits: { guestPerHour: 15, userPerHour: 60 },
  };

  try {
    const res = await fetch(`${getApiBase()}/api/auth/me`, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("application/json")) {
      return fallback;
    }
    const data = (await res.json()) as Partial<AuthMeResponse>;
    return {
      backendAvailable: true,
      authenticated: Boolean(data.authenticated && data.user),
      user: data.user ?? null,
      providers: {
        github: Boolean(data.providers?.github),
        google: Boolean(data.providers?.google),
      },
      limits: {
        guestPerHour: data.limits?.guestPerHour ?? 15,
        userPerHour: data.limits?.userPerHour ?? 60,
      },
    };
  } catch {
    return fallback;
  }
}

export function getOAuthLoginUrl(provider: "github" | "google"): string {
  const base = getApiBase();
  const redirectTo =
    typeof window !== "undefined" ? window.location.pathname || "/" : "/";
  return `${base}/api/auth/login/${provider}?redirectTo=${encodeURIComponent(redirectTo)}`;
}

export async function logoutCloud(): Promise<boolean> {
  try {
    const res = await fetch(`${getApiBase()}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function mergeCloudProgress(
  progress: UserProgress,
  sessions: CompletedSession[]
): Promise<{
  progress: UserProgress;
  sessions: CompletedSession[];
  updatedAt: number;
} | null> {
  const res = await fetch(`${getApiBase()}/api/progress/merge`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ progress, sessions }),
  });
  if (!res.ok) {
    throw new Error(`Cloud sync merge failed (${res.status}).`);
  }
  return (await res.json()) as {
    progress: UserProgress;
    sessions: CompletedSession[];
    updatedAt: number;
  };
}

export async function pushCloudProgress(
  progress: UserProgress
): Promise<{ ok: boolean; updatedAt: number }> {
  const res = await fetch(`${getApiBase()}/api/progress`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(progress),
  });
  if (!res.ok) {
    throw new Error(`Cloud progress save failed (${res.status}).`);
  }
  return (await res.json()) as { ok: boolean; updatedAt: number };
}

export async function upsertCloudSession(
  session: CompletedSession
): Promise<void> {
  const res = await fetch(
    `${getApiBase()}/api/sessions/${encodeURIComponent(session.id)}`,
    {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(session),
    }
  );
  if (!res.ok) {
    throw new Error(`Cloud session save failed (${res.status}).`);
  }
}

export async function deleteCloudSession(sessionId: string): Promise<void> {
  const res = await fetch(
    `${getApiBase()}/api/sessions/${encodeURIComponent(sessionId)}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );
  if (!res.ok) {
    throw new Error(`Cloud session delete failed (${res.status}).`);
  }
}
