import { DESIGN_PATTERN_DIAGRAMS } from "../src/components/DesignPatternDiagram";
import { GENAI_DIAGRAMS } from "../src/components/GenAiDiagram";
import { LESSON_DIAGRAMS } from "../src/components/LessonDiagram";
import { SYSTEM_DESIGN_DIAGRAMS } from "../src/components/SystemDesignDiagram";
import { QUESTION_BANK } from "../src/data/curriculum";
import { LESSONS } from "../src/data/lessons";

const ASCII_ONLY_LANGS = new Set(["architecture", "spec"]);

const sdDiagIds = new Set(SYSTEM_DESIGN_DIAGRAMS.map((d) => d.id));
const dpDiagIds = new Set(DESIGN_PATTERN_DIAGRAMS.map((d) => d.id));
const gaDiagIds = new Set(GENAI_DIAGRAMS.map((d) => d.id));
const lessonDiagIds = new Set(LESSON_DIAGRAMS.map((d) => d.id));
const questionIds = new Set(QUESTION_BANK.map((q) => q.id));

const seenIds = new Set<string>();
const referencedSectionDiagIds = new Set<string>();
const failures: string[] = [];

for (const lesson of LESSONS) {
  const issues: string[] = [];

  if (seenIds.has(lesson.id)) {
    issues.push("duplicate lesson.id");
  }
  seenIds.add(lesson.id);

  if (!questionIds.has(lesson.linkedQuestionId)) {
    issues.push(`broken linkedQuestionId: ${lesson.linkedQuestionId}`);
  }

  const hasHeroDiagram =
    Boolean(lesson.visual) ||
    sdDiagIds.has(lesson.id) ||
    dpDiagIds.has(lesson.id) ||
    gaDiagIds.has(lesson.id) ||
    lessonDiagIds.has(lesson.id);
  if (!hasHeroDiagram) {
    issues.push("missing hero SVG diagram");
  }

  // Validate section-level inline diagrams
  for (const sec of lesson.sections) {
    if (sec.diagramId) {
      referencedSectionDiagIds.add(sec.diagramId);
      if (!lessonDiagIds.has(sec.diagramId)) {
        issues.push(`unresolved section.diagramId: ${sec.diagramId}`);
      }
    }
  }

  // Validate real runnable source code (non-ASCII language, >= 12 lines across code/codeTabs)
  let realCodeBlocks = 0;
  let realCodeLines = 0;
  for (const sec of lesson.sections) {
    if (sec.code && !ASCII_ONLY_LANGS.has(sec.code.language)) {
      realCodeBlocks++;
      realCodeLines += sec.code.snippet.trim().split("\n").length;
    }
    if (sec.codeTabs) {
      for (const tab of sec.codeTabs) {
        if (!ASCII_ONLY_LANGS.has(tab.language)) {
          realCodeBlocks++;
          realCodeLines += tab.snippet.trim().split("\n").length;
        }
      }
    }
  }
  if (realCodeBlocks === 0 || realCodeLines < 12) {
    issues.push(
      `insufficient runnable source code (blocks=${realCodeBlocks}, lines=${realCodeLines})`
    );
  }

  if (!lesson.learningObjectives || lesson.learningObjectives.length < 3) {
    issues.push(
      `learningObjectives < 3 (${lesson.learningObjectives?.length || 0})`
    );
  }
  if (!lesson.intuition?.title || !lesson.intuition?.body) {
    issues.push("missing intuition");
  }
  if (!lesson.keyTakeaways || lesson.keyTakeaways.length < 3) {
    issues.push(`keyTakeaways < 3 (${lesson.keyTakeaways?.length || 0})`);
  }
  if (!lesson.glossary || lesson.glossary.length < 1) {
    issues.push("missing glossary");
  }
  if (!lesson.interviewScript) {
    issues.push("missing interviewScript");
  }
  if (!lesson.interviewPitfalls || lesson.interviewPitfalls.length < 2) {
    issues.push(
      `interviewPitfalls < 2 (${lesson.interviewPitfalls?.length || 0})`
    );
  }
  if (!lesson.quickCheck || lesson.quickCheck.length < 2) {
    issues.push(`quickCheck < 2 (${lesson.quickCheck?.length || 0})`);
  } else {
    lesson.quickCheck.forEach((q, idx) => {
      if (q.correctIndex < 0 || q.correctIndex >= q.options.length) {
        issues.push(`quickCheck[${idx}] invalid correctIndex`);
      }
    });
  }
  if (!lesson.references || lesson.references.length < 1) {
    issues.push("missing references");
  }

  if (issues.length > 0) {
    failures.push(`[${lesson.track}] ${lesson.id}: ${issues.join("; ")}`);
  }
}

// Check for orphaned IDs in LESSON_DIAGRAMS
for (const d of LESSON_DIAGRAMS) {
  if (!seenIds.has(d.id) && !referencedSectionDiagIds.has(d.id)) {
    failures.push(`orphaned LessonDiagram id: ${d.id}`);
  }
}

console.log(
  `Audited ${LESSONS.length} lessons across ${new Set(LESSONS.map((l) => l.track)).size} tracks.`
);
console.log(
  `Registered diagrams: SD=${sdDiagIds.size}, DP=${dpDiagIds.size}, GenAI=${gaDiagIds.size}, Lesson=${lessonDiagIds.size} (incl. ${referencedSectionDiagIds.size} section inline diagrams), Algorithms=${LESSONS.filter((l) => l.visual).length}`
);

if (failures.length > 0) {
  console.error(`\nFAILED (${failures.length} issues):`);
  for (const f of failures) console.error("  - " + f);
  process.exit(1);
}

console.log(
  `\nPASS: ${LESSONS.length}/${LESSONS.length} lessons satisfy all Gold Standard invariants!`
);
