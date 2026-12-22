import type { Lesson } from "../lessons";
import { DESIGN_PATTERNS_BEHAVIORAL_LESSONS } from "./designPatternsBehavioral";
import { DESIGN_PATTERNS_CREATIONAL_LESSONS } from "./designPatternsCreational";
import { DESIGN_PATTERNS_STRUCTURAL_LESSONS } from "./designPatternsStructural";

export const DESIGN_PATTERNS_LESSONS: Lesson[] = [
  ...DESIGN_PATTERNS_CREATIONAL_LESSONS,
  ...DESIGN_PATTERNS_STRUCTURAL_LESSONS,
  ...DESIGN_PATTERNS_BEHAVIORAL_LESSONS,
];
