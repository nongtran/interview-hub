import { Cpu } from "lucide-react";
import { BlueprintSvg } from "./diagrams/BlueprintSvg";
import { DiagramFrame } from "./diagrams/DiagramFrame";
import { GENAI_DIAGRAMS_PART_1 } from "./diagrams/genaiDiagramsPart1";
import { GENAI_DIAGRAMS_PART_2 } from "./diagrams/genaiDiagramsPart2";
import type { SystemDesignDiagramSpec } from "./diagrams/systemDesignTypes";

export const GENAI_DIAGRAMS: SystemDesignDiagramSpec[] = [
  ...GENAI_DIAGRAMS_PART_1,
  ...GENAI_DIAGRAMS_PART_2,
];

const DIAGRAM_MAP: Record<string, SystemDesignDiagramSpec> =
  GENAI_DIAGRAMS.reduce(
    (acc, spec) => {
      acc[spec.id] = spec;
      return acc;
    },
    {} as Record<string, SystemDesignDiagramSpec>
  );

interface GenAiDiagramProps {
  lessonId: string;
}

export function GenAiDiagram({ lessonId }: GenAiDiagramProps) {
  const spec = DIAGRAM_MAP[lessonId];
  if (!spec) return null;

  return (
    <DiagramFrame
      resetKey={lessonId}
      eyebrow={`GenAI Architecture Blueprint • ${spec.badge}`}
      title={spec.title}
      caption={spec.caption}
      accent="indigo"
      surface="blueprint"
      icon={<Cpu className="w-4 h-4 text-indigo-400" />}
      renderSvg={(idPrefix) => (
        <BlueprintSvg
          spec={spec}
          idPrefix={idPrefix}
          defaultViewBox="0 0 760 305"
        />
      )}
    />
  );
}
