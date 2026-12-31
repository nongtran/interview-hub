import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DEFAULT_SEEDED_SRS_IDS,
  QUESTION_MAP,
} from "../data/curriculum";
import { JOURNEYS } from "../data/journeys";
import { playSfx, type SfxType } from "../lib/sfx";
import {
  deleteCloudSession,
  mergeCloudProgress,
  pushCloudProgress,
  upsertCloudSession,
} from "../services/cloudClient";
import {
  FLAGSHIP_TRACK_IDS,
  SECONDARY_TRACK_IDS,
  type CompletedSession,
  type DailyQuest,
  type EngineeringTier,
  type SRSCard,
  type TrackId,
  type UserProgress,
} from "../types/interview";
import {
  deleteSession as deleteStoredSession,
  loadCompletedLessons,
  loadSessions,
  saveSession as saveStoredSession,
} from "../utils/storage";
import { useAuth } from "./AuthContext";

const PROGRESS_STORAGE_KEY = "caliber_progress_v2";
const SESSIONS_STORAGE_KEY = "caliber_interview_sessions_v1";
const LEGACY_LESSONS_KEY = "caliber_completed_lessons_v1";

// Leitner Box intervals: Box 1 (now/12h), Box 2 (1d), Box 3 (3d), Box 4 (7d), Box 5 (14d)
export const SRS_INTERVALS_MS: Record<number, number> = {
  1: 12 * 60 * 60 * 1000,
  2: 24 * 60 * 60 * 1000,
  3: 3 * 24 * 60 * 60 * 1000,
  4: 7 * 24 * 60 * 60 * 1000,
  5: 14 * 24 * 60 * 60 * 1000,
};

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getYesterdayKey(): string {
  const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function createDailyQuests(): DailyQuest[] {
  return [
    {
      id: "quest-stage",
      title: "Complete 1 Lesson or Journey Stage",
      target: 1,
      progress: 0,
      xpReward: 40,
      claimed: false,
    },
    {
      id: "quest-srs",
      title: "Review 5 Interview Q&A SRS Cards",
      target: 5,
      progress: 0,
      xpReward: 50,
      claimed: false,
    },
    {
      id: "quest-xp",
      title: "Earn 120 Study XP Today",
      target: 120,
      progress: 0,
      xpReward: 60,
      claimed: false,
    },
  ];
}

function buildSeededSrsDeck(): Record<string, SRSCard> {
  const now = Date.now();
  const deck: Record<string, SRSCard> = {};
  for (const qId of DEFAULT_SEEDED_SRS_IDS) {
    if (QUESTION_MAP[qId]) {
      deck[qId] = {
        questionId: qId,
        box: 1,
        nextReviewAt: now - 1000, // Due immediately on Day 1
        correctCount: 0,
        wrongCount: 0,
        lastReviewedAt: 0,
      };
    }
  }
  return deck;
}

const LEGACY_LESSON_ID_MAP: Record<string, string> = {
  "lesson-alg-basic-window": "lesson-alg-08-sliding-window",
  "lesson-alg-int-lru-dag": "lesson-alg-07-linked-list",
  "lesson-alg-adv-heaps-dp": "lesson-alg-12-heap",
};

export function migrateCompletedLessonIds(ids: string[]): string[] {
  return Array.from(new Set(ids.map((id) => LEGACY_LESSON_ID_MAP[id] ?? id)));
}

export function createInitialProgress(): UserProgress {
  const legacyLessons =
    typeof window !== "undefined"
      ? migrateCompletedLessonIds(loadCompletedLessons())
      : [];
  return {
    version: 2,
    xp: legacyLessons.length * 35,
    dailyXp: 0,
    dailyGoal: 150,
    streak: 1,
    lastActiveDate: getTodayKey(),
    calibratedTier: null,
    calibrationCompleted: false,
    completedStages: {},
    completedLessonIds: legacyLessons,
    completedGuideIds: [],
    srsDeck: buildSeededSrsDeck(),
    questionNotes: {},
    badges: [],
    quests: {
      date: getTodayKey(),
      items: createDailyQuests(),
    },
    settings: {
      darkMode: false,
      soundEnabled: true,
      freeExplore: true, // Locked default: Free Explore ON by default
      showLeftSidebar: true,
      showRightSidebar: true,
    },
  };
}

function normalizeProgress(raw: Partial<UserProgress>): UserProgress {
  const base = createInitialProgress();
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  const lastActive = raw.lastActiveDate || today;
  let streak = typeof raw.streak === "number" ? raw.streak : 1;
  let dailyXp = typeof raw.dailyXp === "number" ? raw.dailyXp : 0;

  if (lastActive !== today) {
    dailyXp = 0;
    if (lastActive !== yesterday) {
      streak = 1;
    }
  }

  const quests =
    raw.quests?.date === today && Array.isArray(raw.quests.items)
      ? raw.quests
      : { date: today, items: createDailyQuests() };

  const srsDeck =
    raw.srsDeck && Object.keys(raw.srsDeck).length > 0
      ? raw.srsDeck
      : base.srsDeck;

  return {
    ...base,
    ...raw,
    version: 2,
    streak,
    dailyXp,
    lastActiveDate: lastActive,
    completedStages: raw.completedStages || {},
    completedLessonIds: Array.isArray(raw.completedLessonIds)
      ? migrateCompletedLessonIds(raw.completedLessonIds)
      : base.completedLessonIds,
    completedGuideIds: Array.isArray(raw.completedGuideIds)
      ? raw.completedGuideIds
      : [],
    srsDeck,
    questionNotes: raw.questionNotes || {},
    badges: Array.isArray(raw.badges) ? raw.badges : [],
    quests,
    settings: {
      darkMode: Boolean(raw.settings?.darkMode),
      soundEnabled:
        typeof raw.settings?.soundEnabled === "boolean"
          ? raw.settings.soundEnabled
          : true,
      freeExplore:
        typeof raw.settings?.freeExplore === "boolean"
          ? raw.settings.freeExplore
          : true,
      showLeftSidebar:
        typeof raw.settings?.showLeftSidebar === "boolean"
          ? raw.settings.showLeftSidebar
          : true,
      showRightSidebar:
        typeof raw.settings?.showRightSidebar === "boolean"
          ? raw.settings.showRightSidebar
          : true,
    },
  };
}

function loadProgressFromStorage(): UserProgress {
  if (typeof window === "undefined") return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return normalizeProgress(parsed);
  } catch {
    return createInitialProgress();
  }
}

function computeBadges(p: UserProgress, sessionCount: number): string[] {
  const set = new Set(p.badges);
  if (
    p.completedLessonIds.length >= 1 ||
    Object.keys(p.completedStages).length >= 1
  ) {
    set.add("first-step");
  }
  if (p.calibrationCompleted) set.add("calibrated");
  if (sessionCount >= 1) set.add("mock-veteran");
  if (p.xp >= 500) set.add("xp-500");
  if (p.xp >= 1500) set.add("xp-1500");
  const masteredSrs = Object.values(p.srsDeck).filter((c) => c.box >= 4).length;
  if (masteredSrs >= 5) set.add("srs-master");

  for (const j of JOURNEYS) {
    const allDone = j.stages.every((s) => Boolean(p.completedStages[s.id]));
    if (allDone) set.add(`trophy-${j.id}`);
  }
  return Array.from(set);
}

export function getJourneyCompletion(
  journey: (typeof JOURNEYS)[number],
  progress: UserProgress
) {
  const total = journey.stages.length;
  let completed = 0;
  let stars = 0;
  for (const s of journey.stages) {
    const rec = progress.completedStages[s.id];
    const lessonDone =
      s.type === "lesson" &&
      s.lessonId &&
      progress.completedLessonIds.includes(s.lessonId);
    if (rec) {
      completed += 1;
      stars += rec.stars;
    } else if (lessonDone) {
      completed += 1;
      stars += 3;
    }
  }
  return {
    completed,
    total,
    stars,
    maxStars: total * 3,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}

export function isStageUnlocked(
  journey: (typeof JOURNEYS)[number],
  stageIndex: number,
  progress: UserProgress
): boolean {
  if (progress.settings.freeExplore || stageIndex === 0) return true;
  const prev = journey.stages[stageIndex - 1];
  if (!prev) return true;
  if (progress.completedStages[prev.id]) return true;
  if (
    prev.type === "lesson" &&
    prev.lessonId &&
    progress.completedLessonIds.includes(prev.lessonId)
  ) {
    return true;
  }
  return false;
}

export interface ReadinessSummary {
  tier: EngineeringTier;
  label: string;
  shortBadge: string;
  overallPct: number;
  pillarPct: Record<TrackId, number>;
}

interface CompleteStagePayload {
  stageId: string;
  xpEarned: number;
  stars: number;
  scorePercent: number;
}

export type CloudSyncStatus = "local" | "syncing" | "synced" | "error";

interface ProgressContextValue {
  progress: UserProgress;
  sessions: CompletedSession[];
  readiness: ReadinessSummary;
  dueSrsCount: number;
  syncStatus: CloudSyncStatus;
  lastSyncedAt: number | null;
  syncError: string | null;
  forceSyncNow: () => Promise<void>;
  completeStage: (payload: CompleteStagePayload) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  markLessonCompleted: (lessonId: string) => void;
  completeStudyGuide: (
    guideId: string,
    xpReward: number,
    linkedQuestionIds?: string[]
  ) => void;
  setCalibrationResult: (tier: EngineeringTier, bonusXp?: number) => void;
  toggleSrsCard: (questionId: string) => void;
  addQuestionsToSrs: (questionIds: string[]) => void;
  reviewSrsCard: (questionId: string, remembered: boolean) => void;
  saveQuestionNote: (questionId: string, note: string) => void;
  claimQuest: (questId: string) => void;
  recordCompletedSession: (session: CompletedSession) => void;
  deleteCompletedSession: (sessionId: string) => void;
  updateSettings: (partial: Partial<UserProgress["settings"]>) => void;
  exportProgressJson: () => string;
  importProgressJson: (raw: string) => { ok: boolean; message: string };
  resetAllProgress: () => void;
  sfx: (type: SfxType) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [progress, setProgress] = useState<UserProgress>(loadProgressFromStorage);
  const [sessions, setSessions] = useState<CompletedSession[]>(() =>
    typeof window !== "undefined" ? loadSessions() : []
  );
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>("local");
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const hydratedUserIdRef = useRef<string | null>(null);
  const skipNextPushRef = useRef(false);
  const latestProgressRef = useRef(progress);
  const latestSessionsRef = useRef(sessions);
  latestProgressRef.current = progress;
  latestSessionsRef.current = sessions;

  // Initial merge when user signs in (merges local guest progress with D1 cloud state)
  useEffect(() => {
    if (!user) {
      hydratedUserIdRef.current = null;
      setSyncStatus("local");
      setSyncError(null);
      return;
    }
    if (hydratedUserIdRef.current === user.id) return;

    let cancelled = false;
    setSyncStatus("syncing");
    setSyncError(null);

    mergeCloudProgress(latestProgressRef.current, latestSessionsRef.current)
      .then((merged) => {
        if (cancelled || !merged) return;
        hydratedUserIdRef.current = user.id;
        skipNextPushRef.current = true;
        const normalized = normalizeProgress(merged.progress);
        setProgress(normalized);
        setSessions(merged.sessions);
        try {
          window.localStorage.setItem(
            SESSIONS_STORAGE_KEY,
            JSON.stringify(merged.sessions)
          );
        } catch {
          // Ignore storage quota issues
        }
        setLastSyncedAt(merged.updatedAt);
        setSyncStatus("synced");
      })
      .catch((err) => {
        if (cancelled) return;
        setSyncStatus("error");
        setSyncError(
          err instanceof Error ? err.message : "Could not sync with cloud."
        );
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Sync dark mode class & persist progress locally + debounced push to D1
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle(
        "dark",
        progress.settings.darkMode
      );
    }
    try {
      window.localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify(progress)
      );
      window.localStorage.setItem(
        LEGACY_LESSONS_KEY,
        JSON.stringify(progress.completedLessonIds)
      );
    } catch {
      // Ignore storage quota issues
    }

    if (!user || hydratedUserIdRef.current !== user.id) return;
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }

    setSyncStatus("syncing");
    const timer = window.setTimeout(() => {
      pushCloudProgress(progress)
        .then((res) => {
          setLastSyncedAt(res.updatedAt);
          setSyncStatus("synced");
          setSyncError(null);
        })
        .catch((err) => {
          setSyncStatus("error");
          setSyncError(
            err instanceof Error ? err.message : "Failed to save to cloud."
          );
        });
    }, 1200);

    return () => {
      window.clearTimeout(timer);
    };
  }, [progress, user]);

  const forceSyncNow = useCallback(async () => {
    if (!user) return;
    setSyncStatus("syncing");
    setSyncError(null);
    try {
      const merged = await mergeCloudProgress(
        latestProgressRef.current,
        latestSessionsRef.current
      );
      if (merged) {
        hydratedUserIdRef.current = user.id;
        skipNextPushRef.current = true;
        setProgress(normalizeProgress(merged.progress));
        setSessions(merged.sessions);
        try {
          window.localStorage.setItem(
            SESSIONS_STORAGE_KEY,
            JSON.stringify(merged.sessions)
          );
        } catch {
          // Ignore storage quota issues
        }
        setLastSyncedAt(merged.updatedAt);
      }
      setSyncStatus("synced");
    } catch (err) {
      setSyncStatus("error");
      setSyncError(
        err instanceof Error ? err.message : "Manual cloud sync failed."
      );
    }
  }, [user]);

  const applyActivity = useCallback(
    (
      updater: (prev: UserProgress) => UserProgress,
      sessionCountOverride?: number
    ) => {
      setProgress((prev) => {
        const today = getTodayKey();
        const yesterday = getYesterdayKey();
        let nextStreak = prev.streak;
        let baseDailyXp = prev.dailyXp;
        let baseQuests = prev.quests;

        if (prev.lastActiveDate !== today) {
          baseDailyXp = 0;
          baseQuests = { date: today, items: createDailyQuests() };
          nextStreak = prev.lastActiveDate === yesterday ? prev.streak + 1 : 1;
        }

        const prepared: UserProgress = {
          ...prev,
          streak: nextStreak,
          dailyXp: baseDailyXp,
          lastActiveDate: today,
          quests: baseQuests,
        };

        const updated = updater(prepared);
        updated.badges = computeBadges(
          updated,
          sessionCountOverride ?? sessions.length
        );
        return updated;
      });
    },
    [sessions.length]
  );

  const sfx = useCallback(
    (type: SfxType) => {
      playSfx(type, progress.settings.soundEnabled);
    },
    [progress.settings.soundEnabled]
  );

  const completeStage = useCallback(
    ({ stageId, xpEarned, stars, scorePercent }: CompleteStagePayload) => {
      applyActivity((prev) => {
        const existing = prev.completedStages[stageId];
        const nextDailyXp = prev.dailyXp + xpEarned;
        const nextQuests = prev.quests.items.map((q) => {
          if (q.id === "quest-stage") {
            return { ...q, progress: Math.min(q.target, q.progress + 1) };
          }
          if (q.id === "quest-xp") {
            return { ...q, progress: Math.min(q.target, nextDailyXp) };
          }
          return q;
        });

        return {
          ...prev,
          xp: prev.xp + xpEarned,
          dailyXp: nextDailyXp,
          completedStages: {
            ...prev.completedStages,
            [stageId]: {
              stars: Math.max(existing?.stars || 0, stars),
              bestScore: Math.max(existing?.bestScore || 0, scorePercent),
              completedAt: Date.now(),
            },
          },
          quests: { ...prev.quests, items: nextQuests },
        };
      });
    },
    [applyActivity]
  );

  const markLessonCompleted = useCallback(
    (lessonId: string) => {
      applyActivity((prev) => {
        if (prev.completedLessonIds.includes(lessonId)) return prev;
        const xpEarned = 35;
        const nextDailyXp = prev.dailyXp + xpEarned;
        const nextQuests = prev.quests.items.map((q) => {
          if (q.id === "quest-stage") {
            return { ...q, progress: Math.min(q.target, q.progress + 1) };
          }
          if (q.id === "quest-xp") {
            return { ...q, progress: Math.min(q.target, nextDailyXp) };
          }
          return q;
        });

        return {
          ...prev,
          xp: prev.xp + xpEarned,
          dailyXp: nextDailyXp,
          completedLessonIds: [...prev.completedLessonIds, lessonId],
          quests: { ...prev.quests, items: nextQuests },
        };
      });
    },
    [applyActivity]
  );

  const toggleLessonCompleted = useCallback(
    (lessonId: string) => {
      applyActivity((prev) => {
        const exists = prev.completedLessonIds.includes(lessonId);
        if (exists) {
          return {
            ...prev,
            completedLessonIds: prev.completedLessonIds.filter(
              (id) => id !== lessonId
            ),
          };
        }
        const xpEarned = 35;
        const nextDailyXp = prev.dailyXp + xpEarned;
        const nextQuests = prev.quests.items.map((q) => {
          if (q.id === "quest-stage") {
            return { ...q, progress: Math.min(q.target, q.progress + 1) };
          }
          if (q.id === "quest-xp") {
            return { ...q, progress: Math.min(q.target, nextDailyXp) };
          }
          return q;
        });
        return {
          ...prev,
          xp: prev.xp + xpEarned,
          dailyXp: nextDailyXp,
          completedLessonIds: [...prev.completedLessonIds, lessonId],
          quests: { ...prev.quests, items: nextQuests },
        };
      });
    },
    [applyActivity]
  );

  const completeStudyGuide = useCallback(
    (guideId: string, xpReward: number, linkedQuestionIds: string[] = []) => {
      applyActivity((prev) => {
        const alreadyDone = prev.completedGuideIds.includes(guideId);
        const earned = alreadyDone ? 10 : xpReward;
        const nextDailyXp = prev.dailyXp + earned;
        const nextSrs = { ...prev.srsDeck };
        const now = Date.now();
        for (const qId of linkedQuestionIds) {
          if (!nextSrs[qId] && QUESTION_MAP[qId]) {
            nextSrs[qId] = {
              questionId: qId,
              box: 1,
              nextReviewAt: now,
              correctCount: 0,
              wrongCount: 0,
              lastReviewedAt: 0,
            };
          }
        }
        const nextQuests = prev.quests.items.map((q) =>
          q.id === "quest-xp"
            ? { ...q, progress: Math.min(q.target, nextDailyXp) }
            : q
        );
        return {
          ...prev,
          xp: prev.xp + earned,
          dailyXp: nextDailyXp,
          completedGuideIds: alreadyDone
            ? prev.completedGuideIds
            : [...prev.completedGuideIds, guideId],
          srsDeck: nextSrs,
          quests: { ...prev.quests, items: nextQuests },
        };
      });
    },
    [applyActivity]
  );

  const setCalibrationResult = useCallback(
    (tier: EngineeringTier, bonusXp = 50) => {
      applyActivity((prev) => {
        const earned = prev.calibrationCompleted ? 15 : bonusXp;
        const nextDailyXp = prev.dailyXp + earned;
        const nextQuests = prev.quests.items.map((q) =>
          q.id === "quest-xp"
            ? { ...q, progress: Math.min(q.target, nextDailyXp) }
            : q
        );
        return {
          ...prev,
          xp: prev.xp + earned,
          dailyXp: nextDailyXp,
          calibratedTier: tier,
          calibrationCompleted: true,
          quests: { ...prev.quests, items: nextQuests },
        };
      });
    },
    [applyActivity]
  );

  const toggleSrsCard = useCallback((questionId: string) => {
    setProgress((prev) => {
      const next = { ...prev.srsDeck };
      if (next[questionId]) {
        delete next[questionId];
      } else if (QUESTION_MAP[questionId]) {
        next[questionId] = {
          questionId,
          box: 1,
          nextReviewAt: Date.now(),
          correctCount: 0,
          wrongCount: 0,
          lastReviewedAt: 0,
        };
      }
      return { ...prev, srsDeck: next };
    });
  }, []);

  const addQuestionsToSrs = useCallback((questionIds: string[]) => {
    setProgress((prev) => {
      const next = { ...prev.srsDeck };
      const now = Date.now();
      for (const qId of questionIds) {
        if (!next[qId] && QUESTION_MAP[qId]) {
          next[qId] = {
            questionId: qId,
            box: 1,
            nextReviewAt: now,
            correctCount: 0,
            wrongCount: 0,
            lastReviewedAt: 0,
          };
        }
      }
      return { ...prev, srsDeck: next };
    });
  }, []);

  const reviewSrsCard = useCallback(
    (questionId: string, remembered: boolean) => {
      applyActivity((prev) => {
        const card = prev.srsDeck[questionId];
        if (!card) return prev;
        const now = Date.now();
        const nextBox = remembered ? Math.min(5, card.box + 1) : 1;
        const interval = SRS_INTERVALS_MS[nextBox] || SRS_INTERVALS_MS[1];
        const xpEarned = remembered ? 15 : 5;
        const nextDailyXp = prev.dailyXp + xpEarned;

        const nextQuests = prev.quests.items.map((q) => {
          if (q.id === "quest-srs") {
            return { ...q, progress: Math.min(q.target, q.progress + 1) };
          }
          if (q.id === "quest-xp") {
            return { ...q, progress: Math.min(q.target, nextDailyXp) };
          }
          return q;
        });

        return {
          ...prev,
          xp: prev.xp + xpEarned,
          dailyXp: nextDailyXp,
          srsDeck: {
            ...prev.srsDeck,
            [questionId]: {
              ...card,
              box: nextBox,
              nextReviewAt: now + interval,
              correctCount: card.correctCount + (remembered ? 1 : 0),
              wrongCount: card.wrongCount + (remembered ? 0 : 1),
              lastReviewedAt: now,
            },
          },
          quests: { ...prev.quests, items: nextQuests },
        };
      });
    },
    [applyActivity]
  );

  const saveQuestionNote = useCallback((questionId: string, note: string) => {
    setProgress((prev) => {
      const nextNotes = { ...prev.questionNotes };
      if (!note.trim()) {
        delete nextNotes[questionId];
      } else {
        nextNotes[questionId] = note;
      }
      return { ...prev, questionNotes: nextNotes };
    });
  }, []);

  const claimQuest = useCallback(
    (questId: string) => {
      applyActivity((prev) => {
        const targetQuest = prev.quests.items.find((q) => q.id === questId);
        if (
          !targetQuest ||
          targetQuest.claimed ||
          targetQuest.progress < targetQuest.target
        ) {
          return prev;
        }
        return {
          ...prev,
          xp: prev.xp + targetQuest.xpReward,
          dailyXp: prev.dailyXp + targetQuest.xpReward,
          quests: {
            ...prev.quests,
            items: prev.quests.items.map((q) =>
              q.id === questId ? { ...q, claimed: true } : q
            ),
          },
        };
      });
    },
    [applyActivity]
  );

  const recordCompletedSession = useCallback(
    (session: CompletedSession) => {
      const updatedSessions = saveStoredSession(session);
      setSessions(updatedSessions);
      if (user) {
        upsertCloudSession(session).catch(() => {
          setSyncStatus("error");
        });
      }
      applyActivity((prev) => {
        const xpEarned = 80;
        const nextDailyXp = prev.dailyXp + xpEarned;
        const nextQuests = prev.quests.items.map((q) => {
          if (q.id === "quest-xp") {
            return { ...q, progress: Math.min(q.target, nextDailyXp) };
          }
          if (q.id === "quest-stage") {
            return { ...q, progress: Math.min(q.target, q.progress + 1) };
          }
          return q;
        });
        return {
          ...prev,
          xp: prev.xp + xpEarned,
          dailyXp: nextDailyXp,
          quests: { ...prev.quests, items: nextQuests },
        };
      }, updatedSessions.length);
    },
    [applyActivity, user]
  );

  const deleteCompletedSession = useCallback(
    (sessionId: string) => {
      setSessions(deleteStoredSession(sessionId));
      if (user) {
        deleteCloudSession(sessionId).catch(() => {
          setSyncStatus("error");
        });
      }
    },
    [user]
  );

  const updateSettings = useCallback(
    (partial: Partial<UserProgress["settings"]>) => {
      setProgress((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }));
    },
    []
  );

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: "caliber-interview-hub",
        version: 2,
        progress,
        sessions,
      },
      null,
      2
    );
  }, [progress, sessions]);

  const importProgressJson = useCallback(
    (raw: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(raw) as {
          app?: string;
          progress?: Partial<UserProgress>;
          sessions?: CompletedSession[];
        };
        if (!parsed || typeof parsed !== "object" || !parsed.progress) {
          return {
            ok: false,
            message: "Invalid backup file: missing progress object.",
          };
        }
        const restored = normalizeProgress(parsed.progress);
        setProgress(restored);
        if (Array.isArray(parsed.sessions)) {
          window.localStorage.setItem(
            SESSIONS_STORAGE_KEY,
            JSON.stringify(parsed.sessions)
          );
          setSessions(parsed.sessions);
        }
        return {
          ok: true,
          message: `Restored ${restored.xp} XP, ${Object.keys(restored.srsDeck).length} SRS cards, and ${Array.isArray(parsed.sessions) ? parsed.sessions.length : 0} mock sessions.`,
        };
      } catch {
        return {
          ok: false,
          message: "Could not parse JSON file. Please select a valid Caliber backup.",
        };
      }
    },
    []
  );

  const resetAllProgress = useCallback(() => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    setSessions([]);
    try {
      window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
      window.localStorage.removeItem(SESSIONS_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_LESSONS_KEY);
    } catch {
      // Ignore storage issues
    }
  }, []);

  const dueSrsCount = useMemo(() => {
    const now = Date.now();
    return Object.values(progress.srsDeck).filter(
      (c) => c.nextReviewAt <= now && Boolean(QUESTION_MAP[c.questionId])
    ).length;
  }, [progress.srsDeck]);

  const readiness = useMemo<ReadinessSummary>(() => {
    const tracks: TrackId[] = [...FLAGSHIP_TRACK_IDS, ...SECONDARY_TRACK_IDS];
    const pillarPct = {} as Record<TrackId, number>;
    for (const track of tracks) {
      const trackJourneys = JOURNEYS.filter((j) => j.track === track);
      if (trackJourneys.length > 0) {
        const totalStages = trackJourneys.reduce(
          (sum, j) => sum + j.stages.length,
          0
        );
        const doneStages = trackJourneys.reduce(
          (sum, j) => sum + getJourneyCompletion(j, progress).completed,
          0
        );
        const mockBonus = sessions.filter((s) => s.track === track).length * 8;
        pillarPct[track] = Math.min(
          100,
          Math.round((doneStages / Math.max(1, totalStages)) * 100) + mockBonus
        );
      } else {
        pillarPct[track] = Math.min(
          100,
          sessions.filter((s) => s.track === track).length * 25
        );
      }
    }

    const flagshipAvg = Math.round(
      FLAGSHIP_TRACK_IDS.reduce(
        (sum, trackId) => sum + (pillarPct[trackId] || 0),
        0
      ) / Math.max(1, FLAGSHIP_TRACK_IDS.length)
    );

    let tier: EngineeringTier = progress.calibratedTier || "senior";
    if (flagshipAvg >= 70 || progress.xp >= 1600) {
      tier = "principal";
    } else if (flagshipAvg >= 35 || progress.xp >= 650) {
      tier = tier === "principal" ? "principal" : "staff";
    }

    const meta: Record<
      EngineeringTier,
      { label: string; shortBadge: string }
    > = {
      senior: { label: "Senior L5 Track", shortBadge: "L5" },
      staff: { label: "Staff L6 Track", shortBadge: "L6" },
      principal: { label: "Principal L7+ Track", shortBadge: "L7+" },
    };

    return {
      tier,
      label: meta[tier].label,
      shortBadge: meta[tier].shortBadge,
      overallPct: flagshipAvg,
      pillarPct,
    };
  }, [progress, sessions]);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      sessions,
      readiness,
      dueSrsCount,
      syncStatus,
      lastSyncedAt,
      syncError,
      forceSyncNow,
      completeStage,
      toggleLessonCompleted,
      markLessonCompleted,
      completeStudyGuide,
      setCalibrationResult,
      toggleSrsCard,
      addQuestionsToSrs,
      reviewSrsCard,
      saveQuestionNote,
      claimQuest,
      recordCompletedSession,
      deleteCompletedSession,
      updateSettings,
      exportProgressJson,
      importProgressJson,
      resetAllProgress,
      sfx,
    }),
    [
      progress,
      sessions,
      readiness,
      dueSrsCount,
      syncStatus,
      lastSyncedAt,
      syncError,
      forceSyncNow,
      completeStage,
      toggleLessonCompleted,
      markLessonCompleted,
      completeStudyGuide,
      setCalibrationResult,
      toggleSrsCard,
      addQuestionsToSrs,
      reviewSrsCard,
      saveQuestionNote,
      claimQuest,
      recordCompletedSession,
      deleteCompletedSession,
      updateSettings,
      exportProgressJson,
      importProgressJson,
      resetAllProgress,
      sfx,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used inside <ProgressProvider>");
  }
  return ctx;
}
