import { Blocks } from "lucide-react";
import { AI_AND_FDE_DIAGRAMS } from "./diagrams/aiAndFdeDiagrams";
import { AWS_DIAGRAMS } from "./diagrams/awsDiagrams";
import { BlueprintSvg } from "./diagrams/BlueprintSvg";
import { DEVOPS_DIAGRAMS } from "./diagrams/devopsDiagrams";
import { DiagramFrame, type DiagramAccent } from "./diagrams/DiagramFrame";
import { JAVA_SPRING_DIAGRAMS } from "./diagrams/javaSpringDiagrams";
import type { SystemDesignDiagramSpec } from "./diagrams/systemDesignTypes";

export interface LessonDiagramSpec extends SystemDesignDiagramSpec {
  accent?: DiagramAccent;
  eyebrowPrefix?: string;
}

export const LESSON_DIAGRAMS: LessonDiagramSpec[] = [
  ...JAVA_SPRING_DIAGRAMS,
  ...DEVOPS_DIAGRAMS,
  ...AWS_DIAGRAMS,
  ...AI_AND_FDE_DIAGRAMS,
];

const DIAGRAM_MAP: Record<string, LessonDiagramSpec> = LESSON_DIAGRAMS.reduce(
  (acc, spec) => {
    acc[spec.id] = spec;
    return acc;
  },
  {} as Record<string, LessonDiagramSpec>
);

export function hasLessonDiagram(id: string): boolean {
  return Boolean(DIAGRAM_MAP[id]);
}

interface LessonDiagramProps {
  diagramId: string;
  compact?: boolean;
}

export function LessonDiagram({
  diagramId,
  compact = false,
}: LessonDiagramProps) {
  const spec = DIAGRAM_MAP[diagramId];
  if (!spec) return null;

  const accent = spec.accent || "emerald";
  const prefix = spec.eyebrowPrefix || "Technical Blueprint";

  return (
    <DiagramFrame
      resetKey={diagramId}
      eyebrow={`${prefix} • ${spec.badge}`}
      title={spec.title}
      caption={spec.caption}
      accent={accent}
      surface="blueprint"
      compact={compact}
      icon={<Blocks className="w-4 h-4 text-emerald-400" />}
      renderSvg={(idPrefix) => (
        <BlueprintSvg spec={spec} idPrefix={idPrefix} />
      )}
    />
  );
}
