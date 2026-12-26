import { Layers } from "lucide-react";
import { BlueprintSvg } from "./diagrams/BlueprintSvg";
import { DiagramFrame } from "./diagrams/DiagramFrame";
import { SD_DISTRIBUTED_DIAGRAMS } from "./diagrams/systemDesignDistributedDiagrams";
import { SD_FOUNDATIONS_DIAGRAMS } from "./diagrams/systemDesignFoundationsDiagrams";
import { SD_SCALE_DIAGRAMS } from "./diagrams/systemDesignScaleDiagrams";
import type { SystemDesignDiagramSpec } from "./diagrams/systemDesignTypes";
import { SD_WEB_STAFF_DIAGRAMS } from "./diagrams/systemDesignWebStaffDiagrams";

export const SYSTEM_DESIGN_DIAGRAMS: SystemDesignDiagramSpec[] = [
  ...SD_FOUNDATIONS_DIAGRAMS,
  ...SD_DISTRIBUTED_DIAGRAMS,
  ...SD_SCALE_DIAGRAMS,
  ...SD_WEB_STAFF_DIAGRAMS,
];

const DIAGRAM_MAP: Record<string, SystemDesignDiagramSpec> =
  SYSTEM_DESIGN_DIAGRAMS.reduce(
    (acc, spec) => {
      acc[spec.id] = spec;
      return acc;
    },
    {} as Record<string, SystemDesignDiagramSpec>
  );

interface SystemDesignDiagramProps {
  lessonId: string;
}

export function SystemDesignDiagram({ lessonId }: SystemDesignDiagramProps) {
  const spec = DIAGRAM_MAP[lessonId];
  if (!spec) return null;

  return (
    <DiagramFrame
      resetKey={lessonId}
      eyebrow={`Architecture Blueprint • ${spec.badge}`}
      title={spec.title}
      caption={spec.caption}
      accent="sky"
      surface="blueprint"
      icon={<Layers className="w-4 h-4 text-sky-400" />}
      renderSvg={(idPrefix) => (
        <BlueprintSvg
          spec={spec}
          idPrefix={idPrefix}
          defaultViewBox="0 0 760 300"
        />
      )}
    />
  );
}
