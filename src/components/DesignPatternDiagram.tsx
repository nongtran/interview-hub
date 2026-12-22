import { Network } from "lucide-react";
import { BEHAVIORAL_DIAGRAMS } from "./diagrams/behavioralDiagrams";
import { CREATIONAL_DIAGRAMS } from "./diagrams/creationalDiagrams";
import type { PatternDiagramSpec } from "./diagrams/diagramPrimitives";
import { STRUCTURAL_DIAGRAMS } from "./diagrams/structuralDiagrams";

export const DESIGN_PATTERN_DIAGRAMS: PatternDiagramSpec[] = [
  ...CREATIONAL_DIAGRAMS,
  ...STRUCTURAL_DIAGRAMS,
  ...BEHAVIORAL_DIAGRAMS,
];

const DIAGRAM_MAP: Record<string, PatternDiagramSpec> =
  DESIGN_PATTERN_DIAGRAMS.reduce(
    (acc, spec) => {
      acc[spec.id] = spec;
      return acc;
    },
    {} as Record<string, PatternDiagramSpec>
  );

interface DesignPatternDiagramProps {
  lessonId: string;
}

export function DesignPatternDiagram({ lessonId }: DesignPatternDiagramProps) {
  const spec = DIAGRAM_MAP[lessonId];
  if (!spec) return null;

  return (
    <figure className="rounded-2xl border-2 border-slate-800 bg-[#0b1120] text-slate-100 shadow-sm overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-800/90 bg-[#11192d]">
        <div className="flex items-center gap-2 min-w-0">
          <Network className="w-4 h-4 text-violet-400 shrink-0" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-violet-300">
            Visual Architecture • {spec.family}
          </span>
          <span className="hidden sm:inline text-xs font-semibold text-slate-400 truncate">
            — {spec.title}
          </span>
        </div>

        {/* Compact UML Legend */}
        <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-3 border-t-2 border-dashed border-violet-400" />
            impl
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-3 border-t-2 border-amber-400" />
            has-a
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-3 border-t-2 border-sky-400" />
            calls
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block w-3 border-t-2 border-dashed border-emerald-400" />
            creates
          </span>
        </div>
      </div>

      {/* Responsive SVG Canvas */}
      <div className="p-3 sm:p-4 overflow-x-auto bg-[#0b1120]">
        <svg
          viewBox={spec.viewBox || "0 0 760 276"}
          role="img"
          aria-label={spec.title}
          className="w-full min-w-[580px] h-auto block select-none"
        >
          <defs>
            <pattern
              id="dp-dot-grid"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1" fill="#1e293b" />
            </pattern>
            <marker
              id="uml-arrow-sky"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
            </marker>
            <marker
              id="uml-arrow-green"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
            </marker>
            <marker
              id="uml-arrow-amber"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
            </marker>
            <marker
              id="uml-inherit"
              viewBox="0 0 12 12"
              refX="10.5"
              refY="6"
              markerWidth="8"
              markerHeight="8"
              orient="auto-start-reverse"
            >
              <path
                d="M 1 1.5 L 10.5 6 L 1 10.5 z"
                fill="#0b1120"
                stroke="#a78bfa"
                strokeWidth="1.6"
              />
            </marker>
            <marker
              id="uml-diamond"
              viewBox="0 0 12 12"
              refX="1.5"
              refY="6"
              markerWidth="8"
              markerHeight="8"
              orient="auto"
            >
              <path d="M 1 6 L 6 2.5 L 11 6 L 6 9.5 z" fill="#fbbf24" />
            </marker>
          </defs>

          <rect width="100%" height="100%" fill="url(#dp-dot-grid)" rx={8} />
          {spec.render()}
        </svg>
      </div>

      {/* Caption */}
      <figcaption className="px-4 py-2.5 border-t border-slate-800/90 bg-[#11192d]/80 text-xs text-slate-300 leading-relaxed">
        {spec.caption}
      </figcaption>
    </figure>
  );
}
