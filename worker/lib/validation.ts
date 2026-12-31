import { z } from "zod";

const transcriptMessageSchema = z.object({
  role: z.enum(["interviewer", "candidate"]),
  content: z.string().max(12_000),
  code: z.string().max(16_000).optional(),
  codeLanguage: z.string().max(64).optional(),
});

export const askLessonSchema = z.object({
  lessonTitle: z.string().max(300).optional(),
  track: z.string().max(100).optional(),
  level: z.string().max(64).optional(),
  question: z.string().trim().min(1, "Please enter a question to clarify.").max(2_000),
});

export const startInterviewSchema = z.object({
  track: z.string().max(100).optional(),
  level: z.string().max(64).optional(),
  questionTitle: z.string().max(300).optional(),
  questionPrompt: z.string().max(6_000).optional(),
  expectedConcepts: z.array(z.string().max(200)).max(30).optional(),
  customTopic: z.string().max(300).optional(),
  previousTitles: z.array(z.string().max(300)).max(50).optional(),
  questionIndex: z.number().int().min(1).max(20).optional(),
});

export const respondInterviewSchema = z.object({
  track: z.string().max(100).optional(),
  level: z.string().max(64).optional(),
  questionTitle: z.string().max(300).optional(),
  questionPrompt: z.string().max(6_000).optional(),
  expectedConcepts: z.array(z.string().max(200)).max(30).optional(),
  transcript: z
    .array(transcriptMessageSchema)
    .min(1, "Transcript cannot be empty.")
    .max(60),
  questionIndex: z.number().int().min(1).max(20).optional(),
});

export const feedbackSchema = z.object({
  track: z.string().max(100).optional(),
  level: z.string().max(64).optional(),
  questionTitle: z.string().max(300).optional(),
  questionPrompt: z.string().max(6_000).optional(),
  expectedConcepts: z.array(z.string().max(200)).max(30).optional(),
  transcript: z.array(transcriptMessageSchema).max(60).default([]),
  latestAnswer: z.string().max(12_000).optional(),
  code: z.string().max(16_000).optional(),
  codeLanguage: z.string().max(64).optional(),
});

export const hintSchema = z.object({
  track: z.string().max(100).optional(),
  level: z.string().max(64).optional(),
  questionTitle: z.string().max(300).optional(),
  questionPrompt: z.string().max(6_000).optional(),
  expectedConcepts: z.array(z.string().max(200)).max(30).optional(),
  transcript: z.array(transcriptMessageSchema).max(60).default([]),
  draftAnswer: z.string().max(12_000).optional(),
  code: z.string().max(16_000).optional(),
});

export const debriefSchema = z.object({
  track: z.string().max(100).optional(),
  level: z.string().max(64).optional(),
  questionTitle: z.string().max(300).optional(),
  expectedConcepts: z.array(z.string().max(200)).max(30).optional(),
  transcript: z.array(transcriptMessageSchema).max(80).default([]),
  turnFeedbacks: z.array(z.unknown()).max(60).default([]),
});

const srsCardSchema = z.object({
  questionId: z.string().min(1).max(160),
  box: z.number().int().min(1).max(5),
  nextReviewAt: z.number().finite(),
  correctCount: z.number().int().min(0),
  wrongCount: z.number().int().min(0),
  lastReviewedAt: z.number().finite(),
});

const dailyQuestSchema = z.object({
  id: z.string().min(1).max(100),
  title: z.string().min(1).max(200),
  target: z.number().int().min(1),
  progress: z.number().int().min(0),
  xpReward: z.number().int().min(0),
  claimed: z.boolean(),
});

const completedStageSchema = z.object({
  stars: z.number().int().min(0).max(3),
  bestScore: z.number().min(0).max(100),
  completedAt: z.number().finite(),
});

export const userProgressSchema = z.object({
  version: z.number().int().min(1).max(10),
  xp: z.number().int().min(0).max(10_000_000),
  dailyXp: z.number().int().min(0).max(1_000_000),
  dailyGoal: z.number().int().min(10).max(50_000),
  streak: z.number().int().min(0).max(10_000),
  lastActiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  calibratedTier: z.enum(["senior", "staff", "principal"]).nullable(),
  calibrationCompleted: z.boolean(),
  completedStages: z.record(z.string(), completedStageSchema),
  completedLessonIds: z.array(z.string().max(160)).max(2_000),
  completedGuideIds: z.array(z.string().max(160)).max(500),
  srsDeck: z.record(z.string(), srsCardSchema),
  questionNotes: z.record(z.string(), z.string().max(10_000)),
  badges: z.array(z.string().max(100)).max(200),
  quests: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    items: z.array(dailyQuestSchema).max(20),
  }),
  settings: z.object({
    darkMode: z.boolean(),
    soundEnabled: z.boolean(),
    freeExplore: z.boolean(),
    showLeftSidebar: z.boolean(),
    showRightSidebar: z.boolean(),
  }),
});

export const completedSessionSchema = z.object({
  id: z.string().min(1).max(160),
  track: z.string().min(1).max(100),
  level: z.enum(["basic", "intermediate", "advanced"]),
  questionTitle: z.string().min(1).max(400),
  subtopic: z.string().max(200),
  completedAt: z.string().min(1).max(64),
  durationSeconds: z.number().min(0).max(86_400),
  candidateTurns: z.number().int().min(0).max(200),
  coveredConcepts: z.array(z.string().max(200)).max(100),
  expectedConcepts: z.array(z.string().max(200)).max(100),
  transcript: z.array(z.unknown()).max(120),
  turnFeedbacks: z.array(z.unknown()).max(120),
  debrief: z.object({
    calibration: z.string().max(120),
    overallScore: z.number().min(0).max(10),
    dimensionAverages: z.object({
      accuracy: z.number().min(0).max(10),
      depth: z.number().min(0).max(10),
      clarity: z.number().min(0).max(10),
      edgeCases: z.number().min(0).max(10),
    }),
    executiveSummary: z.string().max(5_000),
    topStrengths: z.array(z.string().max(500)).max(20),
    studyPlan: z.array(z.unknown()).max(20),
  }),
  mode: z.enum(["ai-live", "self-eval"]).optional(),
});

export const mergeProgressSchema = z.object({
  progress: userProgressSchema,
  sessions: z.array(completedSessionSchema).max(50).optional().default([]),
});

export type ValidatedUserProgress = z.infer<typeof userProgressSchema>;
export type ValidatedCompletedSession = z.infer<typeof completedSessionSchema>;
