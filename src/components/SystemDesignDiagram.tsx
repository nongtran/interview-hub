import { useEffect, useId, useState } from "react";
import { Layers, Maximize2, X } from "lucide-react";
import { SD_DISTRIBUTED_DIAGRAMS } from "./diagrams/systemDesignDistributedDiagrams";
import { SD_FOUNDATIONS_DIAGRAMS } from "./diagrams/systemDesignFoundationsDiagrams";
import { SD_SCALE_DIAGRAMS } from "./diagrams/systemDesignScaleDiagrams";
import type {
  SystemDesignDiagramMarkers,
  SystemDesignDiagramSpec,
} from "./diagrams/systemDesignTypes";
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

function DiagramSvg({
  spec,
  idPrefix,
}: {
  spec: SystemDesignDiagramSpec;
  idPrefix: string;
}) {
  const gridId = `${idPrefix}-dot-grid`;
  const skyId = `${idPrefix}-arrow-sky`;
  const greenId = `${idPrefix}-arrow-green`;
  const amberId = `${idPrefix}-arrow-amber`;
  const violetId = `${idPrefix}-arrow-violet`;
  const pinkId = `${idPrefix}-arrow-pink`;

  const markers: SystemDesignDiagramMarkers = {
    sky: `url(#${skyId})`,
    green: `url(#${greenId})`,
    amber: `url(#${amberId})`,
    violet: `url(#${violetId})`,
    pink: `url(#${pinkId})`,
  };

  return (
    <svg
      viewBox={spec.viewBox || "0 0 760 300"}
      role="img"
      aria-label={spec.title}
      className="w-full h-auto block select-none"
    >
      <defs>
        <pattern
          id={gridId}
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1" fill="#1e293b" />
        </pattern>
        <marker
          id={skyId}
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
          id={greenId}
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
          id={amberId}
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
          id={violetId}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#a78bfa" />
        </marker>
        <marker
          id={pinkId}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f472b6" />
        </marker>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${gridId})`} />
      {spec.render(markers)}
    </svg>
  );
}

interface SystemDesignDiagramProps {
  lessonId: string;
}

export function SystemDesignDiagram({ lessonId }: SystemDesignDiagramProps) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const baseId = useId().replace(/:/g, "");
  const spec = DIAGRAM_MAP[lessonId];

  useEffect(() => {
    setIsZoomOpen(false);
  }, [lessonId]);

  useEffect(() => {
    if (!isZoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsZoomOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isZoomOpen]);

  if (!spec) return null;

  return (
    <>
      <figure className="rounded-2xl border-2 border-slate-800 bg-[#0b1120] text-slate-100 shadow-sm overflow-hidden">
        {/* Header Bar */}
        <div className="flex flex-wrap items-start justify-between gap-2 px-4 py-2.5 border-b border-slate-800/90 bg-[#11192d]">
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400 shrink-0" />
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
                Architecture Blueprint • {spec.badge}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-200 leading-snug">
              {spec.title}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsZoomOpen(true)}
            title="Expand diagram to fullscreen"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 transition cursor-pointer shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Expand</span>
          </button>
        </div>

        {/* Responsive Full-Fit SVG Canvas (zero horizontal clipping!) */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setIsZoomOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsZoomOpen(true);
            }
          }}
          title="Click to inspect full-size diagram"
          className="p-2.5 sm:p-4 bg-[#0b1120] cursor-zoom-in group relative"
        >
          <DiagramSvg spec={spec} idPrefix={`sd-inline-${baseId}`} />
        </div>

        {/* Caption Footer */}
        <figcaption className="px-4 py-2.5 border-t border-slate-800/90 bg-[#0f172a] text-xs text-slate-300 leading-relaxed flex flex-wrap items-center justify-between gap-2">
          <span>{spec.caption}</span>
        </figcaption>
      </figure>

      {/* Fullscreen Zoom Modal */}
      {isZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={spec.title}
          onClick={() => setIsZoomOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl border-2 border-slate-700 bg-[#0b1120] text-slate-100 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-slate-800 bg-[#11192d]">
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
                  Architecture Blueprint • {spec.badge}
                </p>
                <h3 className="text-sm sm:text-base font-extrabold text-white leading-snug">
                  {spec.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="Close fullscreen diagram"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-auto bg-[#0b1120]">
              <DiagramSvg spec={spec} idPrefix={`sd-modal-${baseId}`} />
            </div>

            <div className="px-4 sm:px-5 py-3 border-t border-slate-800 bg-[#0f172a] text-xs sm:text-sm text-slate-300 leading-relaxed">
              {spec.caption}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
