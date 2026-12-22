import type { DifficultyLevel } from "../../types/interview";
import type { Lesson } from "../lessons";
import { ALGORITHMS_LESSONS_PART_1 } from "./algorithmsPart1";
import { ALGORITHMS_LESSONS_PART_2 } from "./algorithmsPart2";
import { ALGORITHMS_LESSONS_PART_3 } from "./algorithmsPart3";

export const ALGORITHMS_LESSONS: Lesson[] = [
  ...ALGORITHMS_LESSONS_PART_1,
  ...ALGORITHMS_LESSONS_PART_2,
  ...ALGORITHMS_LESSONS_PART_3,
];

export interface AlgorithmRoadmapNode {
  lessonId: string;
  label: string;
  level: DifficultyLevel;
  /** Center X coordinate in a 760x470 SVG viewBox */
  x: number;
  /** Center Y coordinate in a 760x470 SVG viewBox */
  y: number;
  /** Box width in viewBox units */
  w: number;
  /** Box height in viewBox units */
  h: number;
}

export interface AlgorithmRoadmapEdge {
  from: string;
  to: string;
}

/**
 * Single source of truth for the 15-topic Algorithms dependency DAG.
 * Matches the 6-row progression:
 *   Row 1: Arrays
 *   Row 2: Stack & Queue | Hashing | Two Pointers | Prefix Sum | Sorting
 *   Row 3: Linked List | Sliding Window | Binary Search
 *   Row 4: Tree
 *   Row 5: Recursion | Heap
 *   Row 6: Backtracking | Dynamic Programming | Graph
 */
export const ALGORITHMS_ROADMAP_NODES: AlgorithmRoadmapNode[] = [
  // Row 1
  { lessonId: "lesson-alg-01-arrays", label: "Arrays", level: "basic", x: 380, y: 36, w: 132, h: 38 },

  // Row 2
  { lessonId: "lesson-alg-02-stack-queue", label: "Stack & Queue", level: "basic", x: 84, y: 118, w: 132, h: 38 },
  { lessonId: "lesson-alg-03-hashing", label: "Hashing", level: "basic", x: 232, y: 118, w: 132, h: 38 },
  { lessonId: "lesson-alg-04-two-pointers", label: "Two Pointers", level: "basic", x: 380, y: 118, w: 132, h: 38 },
  { lessonId: "lesson-alg-05-prefix-sum", label: "Prefix Sum", level: "basic", x: 528, y: 118, w: 132, h: 38 },
  { lessonId: "lesson-alg-06-sorting", label: "Sorting", level: "basic", x: 676, y: 118, w: 132, h: 38 },

  // Row 3
  { lessonId: "lesson-alg-07-linked-list", label: "Linked List", level: "intermediate", x: 232, y: 200, w: 132, h: 38 },
  { lessonId: "lesson-alg-08-sliding-window", label: "Sliding Window", level: "intermediate", x: 380, y: 200, w: 136, h: 38 },
  { lessonId: "lesson-alg-09-binary-search", label: "Binary Search", level: "intermediate", x: 528, y: 200, w: 132, h: 38 },

  // Row 4
  { lessonId: "lesson-alg-10-tree", label: "Tree", level: "intermediate", x: 380, y: 282, w: 132, h: 38 },

  // Row 5
  { lessonId: "lesson-alg-11-recursion", label: "Recursion", level: "intermediate", x: 304, y: 360, w: 132, h: 38 },
  { lessonId: "lesson-alg-12-heap", label: "Heap", level: "intermediate", x: 456, y: 360, w: 132, h: 38 },

  // Row 6
  { lessonId: "lesson-alg-13-backtracking", label: "Backtracking", level: "advanced", x: 214, y: 440, w: 136, h: 42 },
  { lessonId: "lesson-alg-14-dp", label: "Dynamic Programming", level: "advanced", x: 380, y: 440, w: 158, h: 42 },
  { lessonId: "lesson-alg-15-graph", label: "Graph", level: "advanced", x: 546, y: 440, w: 136, h: 42 },
];

export const ALGORITHMS_ROADMAP_EDGES: AlgorithmRoadmapEdge[] = [
  // From Arrays
  { from: "lesson-alg-01-arrays", to: "lesson-alg-02-stack-queue" },
  { from: "lesson-alg-01-arrays", to: "lesson-alg-03-hashing" },
  { from: "lesson-alg-01-arrays", to: "lesson-alg-04-two-pointers" },
  { from: "lesson-alg-01-arrays", to: "lesson-alg-05-prefix-sum" },
  { from: "lesson-alg-01-arrays", to: "lesson-alg-06-sorting" },

  // From Two Pointers & Sorting
  { from: "lesson-alg-04-two-pointers", to: "lesson-alg-07-linked-list" },
  { from: "lesson-alg-04-two-pointers", to: "lesson-alg-08-sliding-window" },
  { from: "lesson-alg-06-sorting", to: "lesson-alg-09-binary-search" },

  // Into Tree
  { from: "lesson-alg-07-linked-list", to: "lesson-alg-10-tree" },
  { from: "lesson-alg-09-binary-search", to: "lesson-alg-10-tree" },

  // From Tree
  { from: "lesson-alg-10-tree", to: "lesson-alg-11-recursion" },
  { from: "lesson-alg-10-tree", to: "lesson-alg-12-heap" },

  // From Recursion
  { from: "lesson-alg-11-recursion", to: "lesson-alg-13-backtracking" },
  { from: "lesson-alg-11-recursion", to: "lesson-alg-14-dp" },
  { from: "lesson-alg-11-recursion", to: "lesson-alg-15-graph" },
];

const NODE_MAP = new Map<string, AlgorithmRoadmapNode>(
  ALGORITHMS_ROADMAP_NODES.map((n) => [n.lessonId, n])
);

export function getAlgorithmPrerequisites(lessonId: string): AlgorithmRoadmapNode[] {
  return ALGORITHMS_ROADMAP_EDGES.filter((e) => e.to === lessonId)
    .map((e) => NODE_MAP.get(e.from))
    .filter((n): n is AlgorithmRoadmapNode => Boolean(n));
}

export function getAlgorithmUnlocks(lessonId: string): AlgorithmRoadmapNode[] {
  return ALGORITHMS_ROADMAP_EDGES.filter((e) => e.from === lessonId)
    .map((e) => NODE_MAP.get(e.to))
    .filter((n): n is AlgorithmRoadmapNode => Boolean(n));
}
