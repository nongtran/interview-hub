export type TrackId =
  | "java-spring"
  | "system-design"
  | "algorithms"
  | "devops"
  | "aws";

export type DifficultyLevel = "basic" | "intermediate" | "advanced";

export type ScratchpadLanguage =
  | "java"
  | "pseudocode"
  | "sql"
  | "yaml"
  | "terraform"
  | "architecture";

export type NavTab = "tracks" | "lessons" | "interview" | "questions" | "history";

export interface TrackMeta {
  id: TrackId;
  name: string;
  shortName: string;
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
}

export interface SessionLaunchConfig {
  track: TrackId;
  level: DifficultyLevel;
  question?: InterviewQuestion;
  customTopic?: string;
}
