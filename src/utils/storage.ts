import type { CompletedSession } from "../types/interview";

const STORAGE_KEY = "caliber_interview_sessions_v1";
const LESSONS_STORAGE_KEY = "caliber_completed_lessons_v1";

export function loadCompletedLessons(): string[] {
  try {
    const raw = window.localStorage.getItem(LESSONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function markLessonCompleted(lessonId: string): string[] {
  const existing = loadCompletedLessons();
  if (existing.includes(lessonId)) return existing;
  const next = [...existing, lessonId];
  try {
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
  return next;
}

export function toggleLessonCompleted(lessonId: string): string[] {
  const existing = loadCompletedLessons();
  const next = existing.includes(lessonId)
    ? existing.filter((id) => id !== lessonId)
    : [...existing, lessonId];
  try {
    window.localStorage.setItem(LESSONS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
  return next;
}

export function loadSessions(): CompletedSession[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((session) => {
      const track = String(session?.track ?? "");
      if (track === "ai-agents" || track === "ai-sdlc") {
        return { ...session, track: "agentic-ai" };
      }
      return session;
    });
  } catch {
    return [];
  }
}

export function saveSession(session: CompletedSession): CompletedSession[] {
  const existing = loadSessions().filter((s) => s.id !== session.id);
  const next = [session, ...existing].slice(0, 50);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues gracefully
  }
  return next;
}

export function deleteSession(sessionId: string): CompletedSession[] {
  const next = loadSessions().filter((s) => s.id !== sessionId);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage issues
  }
  return next;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatDateShort(iso: string): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  } catch {
    return iso;
  }
}
