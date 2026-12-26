import { useEffect, useId, useState, type ReactNode } from "react";
import { Maximize2, X } from "lucide-react";

export type DiagramAccent =
  | "sky"
  | "indigo"
  | "violet"
  | "emerald"
  | "amber"
  | "rose";

export type DiagramSurface = "blueprint" | "adaptive";

const ACCENT_STYLES: Record<
  DiagramAccent,
  {
    eyebrowBlueprint: string;
    eyebrowAdaptive: string;
    buttonBlueprint: string;
    buttonAdaptive: string;
  }
> = {
  sky: {
    eyebrowBlueprint: "text-sky-300",
    eyebrowAdaptive: "text-sky-700 dark:text-sky-400",
    buttonBlueprint:
      "text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border-sky-500/30",
    buttonAdaptive:
      "text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100 dark:hover:bg-sky-500/20 border-sky-200 dark:border-sky-500/30",
  },
  indigo: {
    eyebrowBlueprint: "text-indigo-300",
    eyebrowAdaptive: "text-indigo-700 dark:text-indigo-400",
    buttonBlueprint:
      "text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-500/30",
    buttonAdaptive:
      "text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 border-indigo-200 dark:border-indigo-500/30",
  },
  violet: {
    eyebrowBlueprint: "text-violet-300",
    eyebrowAdaptive: "text-violet-700 dark:text-violet-400",
    buttonBlueprint:
      "text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 border-violet-500/30",
    buttonAdaptive:
      "text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/10 hover:bg-violet-100 dark:hover:bg-violet-500/20 border-violet-200 dark:border-violet-500/30",
  },
  emerald: {
    eyebrowBlueprint: "text-emerald-300",
    eyebrowAdaptive: "text-emerald-700 dark:text-emerald-400",
    buttonBlueprint:
      "text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30",
    buttonAdaptive:
      "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 border-emerald-200 dark:border-emerald-500/30",
  },
  amber: {
    eyebrowBlueprint: "text-amber-300",
    eyebrowAdaptive: "text-amber-700 dark:text-amber-400",
    buttonBlueprint:
      "text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/30",
    buttonAdaptive:
      "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 border-amber-200 dark:border-amber-500/30",
  },
  rose: {
    eyebrowBlueprint: "text-rose-300",
    eyebrowAdaptive: "text-rose-700 dark:text-rose-400",
    buttonBlueprint:
      "text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border-rose-500/30",
    buttonAdaptive:
      "text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 border-rose-200 dark:border-rose-500/30",
  },
};

export interface DiagramFrameProps {
  resetKey: string;
  eyebrow: string;
  title: string;
  caption: string;
  icon: ReactNode;
  accent?: DiagramAccent;
  surface?: DiagramSurface;
  headerRight?: ReactNode;
  compact?: boolean;
  renderSvg: (idPrefix: string) => ReactNode;
}

export function DiagramFrame({
  resetKey,
  eyebrow,
  title,
  caption,
  icon,
  accent = "sky",
  surface = "blueprint",
  headerRight,
  compact = false,
  renderSvg,
}: DiagramFrameProps) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const baseId = useId().replace(/:/g, "");
  const styles = ACCENT_STYLES[accent];
  const isBlueprint = surface === "blueprint";

  useEffect(() => {
    setIsZoomOpen(false);
  }, [resetKey]);

  useEffect(() => {
    if (!isZoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsZoomOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isZoomOpen]);

  return (
    <>
      <figure
        className={`rounded-2xl border-2 shadow-sm overflow-hidden ${
          compact ? "my-3" : ""
        } ${
          isBlueprint
            ? "border-slate-800 bg-[#0b1120] text-slate-100"
            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 text-slate-900 dark:text-slate-100"
        }`}
      >
        {/* Header Bar */}
        <div
          className={`flex flex-wrap items-start justify-between gap-2 px-4 py-2.5 border-b ${
            isBlueprint
              ? "border-slate-800/90 bg-[#11192d]"
              : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90"
          }`}
        >
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="shrink-0">{icon}</span>
              <span
                className={`text-[11px] font-extrabold uppercase tracking-wider ${
                  isBlueprint ? styles.eyebrowBlueprint : styles.eyebrowAdaptive
                }`}
              >
                {eyebrow}
              </span>
            </div>
            <p
              className={`text-xs font-bold leading-snug ${
                isBlueprint
                  ? "text-slate-200"
                  : "text-slate-800 dark:text-slate-200"
              }`}
            >
              {title}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {headerRight}
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              title="Expand diagram to fullscreen"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold border transition cursor-pointer shrink-0 ${
                isBlueprint ? styles.buttonBlueprint : styles.buttonAdaptive
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Expand</span>
            </button>
          </div>
        </div>

        {/* Interactive Click-to-Zoom SVG Canvas */}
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
          className={`p-2.5 sm:p-4 cursor-zoom-in overflow-x-auto ${
            isBlueprint ? "bg-[#0b1120]" : "bg-white dark:bg-slate-950/70"
          }`}
        >
          {renderSvg(`diag-inline-${baseId}`)}
        </div>

        {/* Caption Footer */}
        <figcaption
          className={`px-4 py-2.5 border-t text-xs leading-relaxed ${
            isBlueprint
              ? "border-slate-800/90 bg-[#0f172a] text-slate-300"
              : "border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300"
          }`}
        >
          {caption}
        </figcaption>
      </figure>

      {/* Fullscreen Zoom Modal */}
      {isZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setIsZoomOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl border-2 shadow-2xl overflow-hidden ${
              isBlueprint
                ? "border-slate-700 bg-[#0b1120] text-slate-100"
                : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            }`}
          >
            <div
              className={`flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b ${
                isBlueprint
                  ? "border-slate-800 bg-[#11192d]"
                  : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
              }`}
            >
              <div className="min-w-0">
                <p
                  className={`text-[11px] font-extrabold uppercase tracking-wider ${
                    isBlueprint
                      ? styles.eyebrowBlueprint
                      : styles.eyebrowAdaptive
                  }`}
                >
                  {eyebrow}
                </p>
                <h3
                  className={`text-sm sm:text-base font-extrabold leading-snug ${
                    isBlueprint
                      ? "text-white"
                      : "text-slate-900 dark:text-white"
                  }`}
                >
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="Close fullscreen diagram"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer shrink-0 ${
                  isBlueprint
                    ? "text-slate-200 bg-slate-800 hover:bg-slate-700 border-slate-700"
                    : "text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border-slate-300 dark:border-slate-700"
                }`}
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>

            <div
              className={`p-4 sm:p-6 overflow-auto ${
                isBlueprint ? "bg-[#0b1120]" : "bg-white dark:bg-slate-950"
              }`}
            >
              {renderSvg(`diag-modal-${baseId}`)}
            </div>

            <div
              className={`px-4 sm:px-5 py-3 border-t text-xs sm:text-sm leading-relaxed ${
                isBlueprint
                  ? "border-slate-800 bg-[#0f172a] text-slate-300"
                  : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300"
              }`}
            >
              {caption}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
