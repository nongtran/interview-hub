import { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, GitBranch } from "lucide-react";
import {
  ALGORITHMS_ROADMAP_EDGES,
  ALGORITHMS_ROADMAP_NODES,
  type AlgorithmRoadmapNode,
} from "../data/lessons/algorithms";

interface AlgorithmsRoadmapGraphProps {
  activeLessonId: string;
  completedLessonIds: string[];
  onSelectLesson: (lessonId: string) => void;
}

const VIEW_W = 760;
const VIEW_H = 478;

const NODE_BY_ID = new Map<string, AlgorithmRoadmapNode>(
  ALGORITHMS_ROADMAP_NODES.map((n) => [n.lessonId, n])
);

const TIER_DOT: Record<AlgorithmRoadmapNode["level"], string> = {
  basic: "bg-emerald-500",
  intermediate: "bg-sky-500",
  advanced: "bg-indigo-500",
};

export function AlgorithmsRoadmapGraph({
  activeLessonId,
  completedLessonIds,
  onSelectLesson,
}: AlgorithmsRoadmapGraphProps) {
  const [expanded, setExpanded] = useState(true);

  const completedCount = ALGORITHMS_ROADMAP_NODES.filter((n) =>
    completedLessonIds.includes(n.lessonId)
  ).length;

  return (
    <section
      aria-label="Algorithms Learning Roadmap"
      className="card-surface overflow-hidden"
    >
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <GitBranch className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
              Algorithms Learning Roadmap
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click any topic to jump directly to its lesson &amp; diagram •{" "}
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {completedCount}/{ALGORITHMS_ROADMAP_NODES.length} Mastered
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-3 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Basic
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500" />
              Intermediate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              Advanced
            </span>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-extrabold text-slate-600 dark:text-slate-300">
            {expanded ? (
              <>
                Hide <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Show Map <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </span>
        </div>
      </button>

      {expanded && (
        <div className="px-3 sm:px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 overflow-x-auto bg-slate-50/60 dark:bg-slate-950/60">
          <div
            className="relative mx-auto min-w-[680px]"
            style={{ width: VIEW_W, height: VIEW_H }}
          >
            {/* Curved Bezier Dependency Edges */}
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {ALGORITHMS_ROADMAP_EDGES.map((edge) => {
                const from = NODE_BY_ID.get(edge.from);
                const to = NODE_BY_ID.get(edge.to);
                if (!from || !to) return null;

                const x1 = from.x;
                const y1 = from.y + from.h / 2;
                const x2 = to.x;
                const y2 = to.y - to.h / 2;
                const midY = (y1 + y2) / 2;
                const d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;

                const isHighlighted =
                  edge.from === activeLessonId || edge.to === activeLessonId;
                const bothDone =
                  completedLessonIds.includes(edge.from) &&
                  completedLessonIds.includes(edge.to);

                return (
                  <path
                    key={`${edge.from}->${edge.to}`}
                    d={d}
                    fill="none"
                    strokeWidth={isHighlighted ? 2.6 : 1.8}
                    className={
                      isHighlighted
                        ? "stroke-sky-500 dark:stroke-sky-400 transition-colors"
                        : bothDone
                        ? "stroke-emerald-400 dark:stroke-emerald-600 transition-colors"
                        : "stroke-slate-300 dark:stroke-slate-700 transition-colors"
                    }
                  />
                );
              })}
            </svg>

            {/* Accessible Interactive Topic Nodes */}
            {ALGORITHMS_ROADMAP_NODES.map((node) => {
              const isActive = node.lessonId === activeLessonId;
              const isDone = completedLessonIds.includes(node.lessonId);
              return (
                <button
                  key={node.lessonId}
                  type="button"
                  onClick={() => onSelectLesson(node.lessonId)}
                  aria-current={isActive ? "step" : undefined}
                  style={{
                    left: node.x - node.w / 2,
                    top: node.y - node.h / 2,
                    width: node.w,
                    height: node.h,
                  }}
                  className={`absolute rounded-xl border-2 px-2.5 flex items-center justify-center gap-1.5 text-center transition-all cursor-pointer select-none ${
                    isActive
                      ? "bg-sky-600 border-sky-400 text-white shadow-md shadow-sky-500/25 scale-[1.03] z-10"
                      : isDone
                      ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 hover:border-emerald-500"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-sky-400 dark:hover:border-sky-500 hover:shadow-sm"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? "text-white" : "text-emerald-500"
                      }`}
                    />
                  ) : (
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isActive ? "bg-white" : TIER_DOT[node.level]
                      }`}
                    />
                  )}
                  <span className="text-[11px] font-extrabold leading-tight">
                    {node.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
