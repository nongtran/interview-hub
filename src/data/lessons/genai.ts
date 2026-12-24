import type { Lesson } from "../lessons";
import { GENAI_LESSONS_PART_1 } from "./genaiPart1";
import { GENAI_LESSONS_PART_2 } from "./genaiPart2";

export const GENAI_LESSONS: Lesson[] = [
  ...GENAI_LESSONS_PART_1,
  ...GENAI_LESSONS_PART_2,
];
