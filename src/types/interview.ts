export type TrackId =
  | "java-spring"
  | "system-design"
  | "ai-agents"
  | "ai-sdlc"
  | "fde"
  | "genai"
  | "design-patterns"
  | "algorithms"
  | "devops"
  | "aws";

export const FLAGSHIP_TRACK_IDS: TrackId[] = [
  "java-spring",
  "system-design",
  "ai-agents",
  "ai-sdlc",
  "fde",
];

export const SECONDARY_TRACK_IDS: TrackId[] = [
  "genai",
  "design-patterns",
  "algorithms",
  "devops",
  "aws",
];

export type DifficultyLevel = "basic" | "intermediate" | "advanced";

export type EngineeringTier = "senior" | "staff" | "principal";

export type JourneyTheme =
  | "emerald"
  | "indigo"
  | "violet"
  | "amber"
  | "sky"
  | "rose";

export type ScratchpadLanguage =
  | "java"
  | "pseudocode"
  | "sql"
  | "yaml"
  | "terraform"
  | "architecture"
  | "python"
  | "typescript"
  | "spec";

export type NavTab =
  | "path"
  | "journey"
  | "lessons"
  | "qa"
  | "interview"
  | "resources";

export interface TrackMeta {
  id: TrackId;
  name: string;
  shortName: string;
  emoji: string;
  theme: JourneyTheme;
  isFlagship: boolean;
  tagline: string;
  description: string;
  defaultLanguage: ScratchpadLanguage;
  corePillars: string[];
}

export interface InterviewQuestion {
  id: string;
  track: TrackId;
  level: DifficultyLevel;
  subtopic: string;
  title: string;
  prompt: string;
  interviewerIntent: string;
  expectedConcepts: string[];
  recommendedLanguage: ScratchpadLanguage;
  starterTemplate?: string;
  estimatedMinutes: number;
  seniorAnswer?: string;
  staffUpgrade?: string;
  redFlags?: string[];
  followUpProbes?: string[];
  tradeOffs?: string[];
  sourceLabel?: string;
  sourceUrl?: string;
  isRfcDefense?: boolean;
}

export interface ChatTurn {
  id: string;
  role: "interviewer" | "candidate";
  content: string;
  code?: string;
  codeLanguage?: ScratchpadLanguage;
  timestamp: string;
  isHint?: boolean;
}

export interface RubricScores {
  accuracy: number;
  depth: number;
  clarity: number;
  edgeCases: number;
}

export interface TurnFeedback {
  turnId: string;
  turnNumber: number;
  verdict: "Strong Signal" | "Developing" | "Needs Depth" | string;
  scores: RubricScores;
  summary: string;
  strengths: string[];
  gaps: string[];
  seniorUpgrade: string;
  coveredConcepts: string[];
  nextFocusTip: string;
}

export interface StudyPlanItem {
  topic: string;
  priority: "High" | "Medium" | "Polish" | string;
  action: string;
}

export interface DebriefReport {
  calibration: string;
  overallScore: number;
  dimensionAverages: RubricScores;
  executiveSummary: string;
  topStrengths: string[];
  studyPlan: StudyPlanItem[];
}

export interface CompletedSession {
  id: string;
  track: TrackId;
  level: DifficultyLevel;
  questionTitle: string;
  subtopic: string;
  completedAt: string;
  durationSeconds: number;
  candidateTurns: number;
  coveredConcepts: string[];
  expectedConcepts: string[];
  transcript: ChatTurn[];
  turnFeedbacks: TurnFeedback[];
  debrief: DebriefReport;
  mode?: "ai-live" | "self-eval";
}

export interface SessionLaunchConfig {
  track: TrackId;
  level: DifficultyLevel;
  question?: InterviewQuestion;
  customTopic?: string;
  preferredMode?: "ai-live" | "self-eval";
}

// ======================== JOURNEY & ROADMAP TYPES ========================

export type StageType =
  | "lesson"
  | "concept_drill"
  | "incident_case"
  | "boss_mock";

export interface StageQuizItem {
  id: string;
  category: string;
  scenario?: string;
  codeSnippet?: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  staffTakeaway: string;
}

export interface JourneyStage {
  id: string;
  journeyId: string;
  order: number;
  title: string;
  subtitle: string;
  type: StageType;
  xpReward: number;
  estimatedMinutes: number;
  storyIntro: string;
  lessonId?: string;
  linkedQuestionId?: string;
  quizItems?: StageQuizItem[];
  bossTitle?: string;
  bossRole?: string;
  bossTaunt?: string;
}

export interface Journey {
  id: string;
  track: TrackId;
  tier: EngineeringTier;
  tierLabel: string;
  title: string;
  subtitle: string;
  theme: JourneyTheme;
  emoji: string;
  sourceInspiration: string;
  description: string;
  storySetting: string;
  trophyName: string;
  stages: JourneyStage[];
}

export interface CalibrationQuestion {
  id: string;
  track: TrackId;
  tier: EngineeringTier;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RoadmapTier {
  id: string;
  tierNumber: number;
  tier: EngineeringTier;
  levelLabel: string;
  title: string;
  subtitle: string;
  theme: JourneyTheme;
  emoji: string;
  estimatedHours: string;
  canDoStatements: string[];
  journeyIds: string[];
  recommendedGuideId: string;
}

// ======================== SRS & PROGRESS TYPES ========================

export interface SRSCard {
  questionId: string;
  box: number; // Leitner Box 1..5
  nextReviewAt: number; // timestamp ms
  correctCount: number;
  wrongCount: number;
  lastReviewedAt: number;
}

export interface DailyQuest {
  id: string;
  title: string;
  target: number;
  progress: number;
  xpReward: number;
  claimed: boolean;
}

export interface CompletedStageRecord {
  stars: number;
  bestScore: number;
  completedAt: number;
}

export interface UserProgress {
  version: number;
  xp: number;
  dailyXp: number;
  dailyGoal: number;
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
  calibratedTier: EngineeringTier | null;
  calibrationCompleted: boolean;
  completedStages: Record<string, CompletedStageRecord>;
  completedLessonIds: string[];
  completedGuideIds: string[];
  srsDeck: Record<string, SRSCard>;
  questionNotes: Record<string, string>;
  badges: string[];
  quests: {
    date: string;
    items: DailyQuest[];
  };
  settings: {
    darkMode: boolean;
    soundEnabled: boolean;
    freeExplore: boolean;
    showLeftSidebar: boolean;
    showRightSidebar: boolean;
  };
}

// ======================== REFERENCE LIBRARY TYPES ========================

export interface ReferenceWebsite {
  id: string;
  name: string;
  url: string;
  pillar: TrackId | "leadership";
  tierRange: string;
  category: string;
  bestFor: string;
  signatureSeries: string;
  emoji: string;
}

export interface SeminalWork {
  id: string;
  title: string;
  author: string;
  kind: "Book" | "Paper" | "Report" | "Specification";
  pillar: TrackId | "leadership";
  url: string;
  whyStaffInterviewersCare: string;
  keyTakeaways: string[];
  emoji: string;
}

export interface CheatSheetGuide {
  id: string;
  title: string;
  pillar: TrackId | "leadership";
  tierLabel: string;
  source: string;
  summary: string;
  formulaBlock: string;
  highlights: { label: string; detail: string }[];
  commonMistake: {
    seniorTrap: string;
    principalFraming: string;
    why: string;
  };
}

export interface StudyGuideArticle {
  id: string;
  title: string;
  subtitle: string;
  pillar: TrackId | "leadership";
  tierLabel: string;
  source: string;
  readMinutes: number;
  intro: string;
  paragraphs: string[];
  linkedQuestionIds: string[];
  quiz: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}
