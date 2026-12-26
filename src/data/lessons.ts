import type { DifficultyLevel, TrackId } from "../types/interview";
import { AI_AGENTS_LESSONS } from "./lessons/aiAgentsLessons";
import { AI_SDLC_LESSONS } from "./lessons/aiSdlcLessons";
import { ALGORITHMS_LESSONS } from "./lessons/algorithms";
import { AWS_LESSONS } from "./lessons/awsLessons";
import { DESIGN_PATTERNS_LESSONS } from "./lessons/designPatterns";
import { DEVOPS_LESSONS } from "./lessons/devopsLessons";
import { FDE_LESSONS } from "./lessons/fdeLessons";
import { GENAI_LESSONS } from "./lessons/genai";
import { JAVA_SPRING_LESSONS } from "./lessons/javaSpringLessons";
import { STAFF_UPGRADES_LESSONS } from "./lessons/staffUpgradesLessons";
import { SYSTEM_DESIGN_LESSONS } from "./lessons/systemDesign";

export interface LessonComparisonTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface LessonGlossaryItem {
  term: string;
  definition: string;
}

export type AlgorithmVisualId =
  | "arrays"
  | "stack-queue"
  | "hashing"
  | "two-pointers"
  | "prefix-sum"
  | "sorting"
  | "linked-list"
  | "sliding-window"
  | "binary-search"
  | "tree"
  | "recursion"
  | "heap"
  | "backtracking"
  | "dp"
  | "graph";

export interface LessonVisual {
  id: AlgorithmVisualId;
  title: string;
  caption: string;
}

export interface LessonCodeTab {
  label: string;
  language: string;
  title?: string;
  variant?: "default" | "anti-pattern" | "production";
  snippet: string;
}

export interface LessonSection {
  heading: string;
  body: string;
  steps?: string[];
  diagramId?: string;
  callout?: {
    type: "analogy" | "tip" | "example" | "warning";
    title: string;
    body: string;
  };
  table?: LessonComparisonTable;
  code?: {
    language: string;
    title?: string;
    snippet: string;
  };
  codeTabs?: LessonCodeTab[];
}

export interface LessonQuizItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonReference {
  label: string;
  url: string;
}

export interface Lesson {
  id: string;
  track: TrackId;
  level: DifficultyLevel;
  category?: string;
  order: number;
  title: string;
  subtitle: string;
  readMinutes: number;
  summary: string;
  learningObjectives?: string[];
  intuition?: {
    title: string;
    body: string;
  };
  visual?: LessonVisual;
  keyTakeaways: string[];
  sections: LessonSection[];
  glossary?: LessonGlossaryItem[];
  interviewScript?: string;
  interviewPitfalls: string[];
  quickCheck: LessonQuizItem[];
  linkedQuestionId: string;
  references?: LessonReference[];
}

export const LESSONS: Lesson[] = [
  ...JAVA_SPRING_LESSONS,
  ...SYSTEM_DESIGN_LESSONS,
  ...ALGORITHMS_LESSONS,
  ...DEVOPS_LESSONS,
  ...AWS_LESSONS,
  ...STAFF_UPGRADES_LESSONS,
  ...AI_AGENTS_LESSONS,
  ...AI_SDLC_LESSONS,
  ...FDE_LESSONS,
  ...GENAI_LESSONS,
  ...DESIGN_PATTERNS_LESSONS,
];

export function getLessonsByTrack(track: TrackId): Lesson[] {
  return LESSONS.filter((l) => l.track === track).sort(
    (a, b) => a.order - b.order
  );
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === lessonId);
}
