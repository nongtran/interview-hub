import type { Lesson } from "../lessons";
import { SYSTEM_DESIGN_LESSONS_PART_1 } from "./systemDesignPart1";
import { SYSTEM_DESIGN_LESSONS_PART_2 } from "./systemDesignPart2";
import { SYSTEM_DESIGN_LESSONS_PART_3 } from "./systemDesignPart3";

export const SYSTEM_DESIGN_LESSONS: Lesson[] = [
  ...SYSTEM_DESIGN_LESSONS_PART_1,
  ...SYSTEM_DESIGN_LESSONS_PART_2,
  ...SYSTEM_DESIGN_LESSONS_PART_3,
];
