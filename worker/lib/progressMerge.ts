import type {
  ValidatedCompletedSession,
  ValidatedUserProgress,
} from "./validation";

export function mergeUserProgress(
  cloud: ValidatedUserProgress | null,
  local: ValidatedUserProgress
): ValidatedUserProgress {
  if (!cloud) {
    return local;
  }

  const newerIsLocal = local.lastActiveDate >= cloud.lastActiveDate;
  const sameDay = local.lastActiveDate === cloud.lastActiveDate;

  const completedStages: ValidatedUserProgress["completedStages"] = {
    ...cloud.completedStages,
  };
  for (const [stageId, localRec] of Object.entries(local.completedStages)) {
    const cloudRec = completedStages[stageId];
    if (!cloudRec) {
      completedStages[stageId] = localRec;
    } else {
      completedStages[stageId] = {
        stars: Math.max(cloudRec.stars, localRec.stars),
        bestScore: Math.max(cloudRec.bestScore, localRec.bestScore),
        completedAt: Math.max(cloudRec.completedAt, localRec.completedAt),
      };
    }
  }

  const srsDeck: ValidatedUserProgress["srsDeck"] = { ...cloud.srsDeck };
  for (const [qId, localCard] of Object.entries(local.srsDeck)) {
    const cloudCard = srsDeck[qId];
    if (!cloudCard) {
      srsDeck[qId] = localCard;
    } else {
      const localNewer = localCard.lastReviewedAt >= cloudCard.lastReviewedAt;
      srsDeck[qId] = {
        questionId: qId,
        box: Math.max(cloudCard.box, localCard.box),
        nextReviewAt: localNewer
          ? localCard.nextReviewAt
          : cloudCard.nextReviewAt,
        correctCount: Math.max(cloudCard.correctCount, localCard.correctCount),
        wrongCount: Math.max(cloudCard.wrongCount, localCard.wrongCount),
        lastReviewedAt: Math.max(
          cloudCard.lastReviewedAt,
          localCard.lastReviewedAt
        ),
      };
    }
  }

  const questionNotes: Record<string, string> = { ...cloud.questionNotes };
  for (const [qId, note] of Object.entries(local.questionNotes)) {
    const trimmed = note.trim();
    if (trimmed) {
      questionNotes[qId] = note;
    }
  }

  let quests = newerIsLocal ? local.quests : cloud.quests;
  if (cloud.quests.date === local.quests.date) {
    const localMap = new Map(local.quests.items.map((q) => [q.id, q]));
    quests = {
      date: cloud.quests.date,
      items: cloud.quests.items.map((cq) => {
        const lq = localMap.get(cq.id);
        if (!lq) return cq;
        return {
          ...cq,
          progress: Math.max(cq.progress, lq.progress),
          claimed: cq.claimed || lq.claimed,
        };
      }),
    };
  }

  return {
    version: Math.max(cloud.version, local.version),
    xp: Math.max(cloud.xp, local.xp),
    dailyXp: sameDay
      ? Math.max(cloud.dailyXp, local.dailyXp)
      : newerIsLocal
        ? local.dailyXp
        : cloud.dailyXp,
    dailyGoal: local.dailyGoal || cloud.dailyGoal,
    streak: sameDay
      ? Math.max(cloud.streak, local.streak)
      : newerIsLocal
        ? local.streak
        : cloud.streak,
    lastActiveDate: newerIsLocal ? local.lastActiveDate : cloud.lastActiveDate,
    calibratedTier: cloud.calibratedTier ?? local.calibratedTier,
    calibrationCompleted:
      cloud.calibrationCompleted || local.calibrationCompleted,
    completedStages,
    completedLessonIds: Array.from(
      new Set([...cloud.completedLessonIds, ...local.completedLessonIds])
    ),
    completedGuideIds: Array.from(
      new Set([...cloud.completedGuideIds, ...local.completedGuideIds])
    ),
    srsDeck,
    questionNotes,
    badges: Array.from(new Set([...cloud.badges, ...local.badges])),
    quests,
    settings: {
      ...cloud.settings,
      ...local.settings,
    },
  };
}

export function mergeInterviewSessions(
  cloudSessions: ValidatedCompletedSession[],
  localSessions: ValidatedCompletedSession[]
): ValidatedCompletedSession[] {
  const byId = new Map<string, ValidatedCompletedSession>();
  for (const s of cloudSessions) {
    byId.set(s.id, s);
  }
  for (const s of localSessions) {
    if (!byId.has(s.id)) {
      byId.set(s.id, s);
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
    .slice(0, 50);
}
