import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  Lightbulb,
  Loader2,
  MessageSquareQuote,
  Play,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import {
  FLAGSHIP_TRACKS,
  LEVEL_META,
  QUESTION_BANK,
  SECONDARY_TRACKS,
  TRACK_MAP,
} from "../data/curriculum";
import { LESSONS, getLessonsByTrack, type Lesson } from "../data/lessons";
import {
  getAlgorithmPrerequisites,
  getAlgorithmUnlocks,
} from "../data/lessons/algorithms";
import { JOURNEY_THEMES } from "../lib/themes";
import { requestLessonAnswer } from "../services/aiClient";
import type {
  DifficultyLevel,
  SessionLaunchConfig,
  TrackId,
} from "../types/interview";
import { AlgorithmDiagram } from "./AlgorithmDiagram";
import { AlgorithmsRoadmapGraph } from "./AlgorithmsRoadmapGraph";
import { CodeBlock, CodeTabs } from "./CodeBlock";
import { DesignPatternDiagram } from "./DesignPatternDiagram";
import { GenAiDiagram } from "./GenAiDiagram";
import { LessonDiagram } from "./LessonDiagram";
import { SystemDesignDiagram } from "./SystemDesignDiagram";
import { InlineMarkdown, RichMessage } from "../utils/markdown";

interface LessonsViewProps {
  initialTrack: TrackId;
  initialLevel?: DifficultyLevel | "all";
  initialLessonId?: string;
  completedLessonIds: string[];
  onToggleLessonCompleted: (lessonId: string) => void;
  onMarkLessonCompleted: (lessonId: string) => void;
  onStartMockFromLesson: (config: SessionLaunchConfig) => void;
}

export function LessonsView({
  initialTrack,
  initialLevel = "all",
  initialLessonId,
  completedLessonIds,
  onToggleLessonCompleted,
  onMarkLessonCompleted,
  onStartMockFromLesson,
}: LessonsViewProps) {
  const [selectedTrack, setSelectedTrack] = useState<TrackId>(initialTrack);
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | "all">(
    initialLevel
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    () =>
      initialLessonId ||
      getLessonsByTrack(initialTrack)[0]?.id ||
      LESSONS[0].id
  );

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [studyQuestion, setStudyQuestion] = useState("");
  const [tutorReply, setTutorReply] = useState<string | null>(null);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [isAskingTutor, setIsAskingTutor] = useState(false);

  useEffect(() => {
    setSelectedTrack(initialTrack);
    setLevelFilter(initialLevel);
    if (initialLessonId) {
      setSelectedLessonId(initialLessonId);
      return;
    }
    const trackLessons = getLessonsByTrack(initialTrack);
    const firstMatch =
      initialLevel === "all"
        ? trackLessons[0]
        : trackLessons.find((l) => l.level === initialLevel) || trackLessons[0];
    if (firstMatch) {
      setSelectedLessonId(firstMatch.id);
    }
  }, [initialTrack, initialLevel, initialLessonId]);

  const trackLessons = useMemo(
    () => getLessonsByTrack(selectedTrack),
    [selectedTrack]
  );

  const visibleLessons = useMemo(() => {
    if (levelFilter === "all") return trackLessons;
    return trackLessons.filter((l) => l.level === levelFilter);
  }, [trackLessons, levelFilter]);

  const activeLesson: Lesson =
    visibleLessons.find((l) => l.id === selectedLessonId) ||
    visibleLessons[0] ||
    trackLessons[0] ||
    LESSONS[0];

  useEffect(() => {
    setStudyQuestion("");
    setTutorReply(null);
    setTutorError(null);
  }, [activeLesson.id]);

  const trackReviewedCount = trackLessons.filter((l) =>
    completedLessonIds.includes(l.id)
  ).length;
  const totalReviewedCount = LESSONS.filter((l) =>
    completedLessonIds.includes(l.id)
  ).length;
  const isLessonReviewed = completedLessonIds.includes(activeLesson.id);

  const algorithmPrereqs = useMemo(
    () =>
      activeLesson.track === "algorithms"
        ? getAlgorithmPrerequisites(activeLesson.id)
        : [],
    [activeLesson.id, activeLesson.track]
  );

  const algorithmUnlocks = useMemo(
    () =>
      activeLesson.track === "algorithms"
        ? getAlgorithmUnlocks(activeLesson.id)
        : [],
    [activeLesson.id, activeLesson.track]
  );

  const handleJumpToLesson = (lessonId: string) => {
    setLevelFilter("all");
    setSelectedLessonId(lessonId);
  };

  const linkedQuestion = QUESTION_BANK.find(
    (q) => q.id === activeLesson.linkedQuestionId
  );

  const currentLessonIndex = trackLessons.findIndex(
    (l) => l.id === activeLesson.id
  );
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < trackLessons.length - 1
      ? trackLessons[currentLessonIndex + 1]
      : null;

  const trackMeta = TRACK_MAP[selectedTrack];
  const trackTheme = JOURNEY_THEMES[trackMeta.theme];

  const handleLaunchMock = () => {
    onMarkLessonCompleted(activeLesson.id);
    onStartMockFromLesson({
      track: activeLesson.track,
      level: activeLesson.level,
      question: linkedQuestion,
      customTopic: linkedQuestion ? undefined : activeLesson.title,
    });
  };

  const handleAskTutor = async () => {
    const trimmed = studyQuestion.trim();
    if (!trimmed || isAskingTutor) return;
    setIsAskingTutor(true);
    setTutorError(null);
    try {
      const data = await requestLessonAnswer({
        lessonTitle: activeLesson.title,
        track: activeLesson.track,
        level: activeLesson.level,
        question: trimmed,
      });
      setTutorReply(data.answer || "");
    } catch (err) {
      setTutorError(
        err instanceof Error ? err.message : "Failed to get clarification."
      );
    } finally {
      setIsAskingTutor(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Deep-Dive Engineering Curriculum • {totalReviewedCount} /{" "}
            {LESSONS.length} Completed
          </p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Study Lessons
          </h1>
        </div>

        {/* Flagship + Secondary Track Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FLAGSHIP_TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => {
                setSelectedTrack(track.id);
                setLevelFilter("all");
                const first = getLessonsByTrack(track.id)[0];
                if (first) setSelectedLessonId(first.id);
              }}
              className={`px-3.5 py-2 text-xs font-extrabold rounded-xl border-2 transition-all cursor-pointer ${
                selectedTrack === track.id
                  ? "bg-emerald-500 border-emerald-700 text-white btn-3d"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-400"
              }`}
            >
              {track.emoji} {track.shortName}
            </button>
          ))}
          <span className="text-xs font-bold text-slate-400 px-1">| More:</span>
          {SECONDARY_TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => {
                setSelectedTrack(track.id);
                setLevelFilter("all");
                const first = getLessonsByTrack(track.id)[0];
                if (first) setSelectedLessonId(first.id);
              }}
              className={`px-3 py-2 text-xs font-bold rounded-xl border-2 transition-all cursor-pointer ${
                selectedTrack === track.id
                  ? "bg-slate-900 dark:bg-sky-500 border-slate-900 dark:border-sky-500 text-white dark:text-slate-950"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-400"
              }`}
            >
              {track.emoji} {track.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Algorithms Interactive Roadmap Graph */}
      {selectedTrack === "algorithms" && (
        <AlgorithmsRoadmapGraph
          activeLessonId={activeLesson.id}
          completedLessonIds={completedLessonIds}
          onSelectLesson={handleJumpToLesson}
        />
      )}

      {/* Main Split: Syllabus Index + Lesson Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SYLLABUS INDEX */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="card-surface p-4 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-slate-900 dark:text-white">
                  {trackMeta.emoji} {trackMeta.name}
                </span>
                <span className="font-mono font-bold tabular-nums text-slate-500 dark:text-slate-400">
                  {trackReviewedCount}/{trackLessons.length}
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${trackTheme.progressBar}`}
                  style={{
                    width: `${
                      trackLessons.length > 0
                        ? (trackReviewedCount / trackLessons.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* Level Filter */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {(["all", "basic", "intermediate", "advanced"] as const).map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`px-2 py-1.5 text-[11px] font-extrabold rounded-lg transition-colors cursor-pointer truncate ${
                      levelFilter === lvl
                        ? "bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-sm"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {lvl === "all" ? "All Levels" : LEVEL_META[lvl].shortLabel}
                  </button>
                )
              )}
            </div>

            {/* Lesson Items */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800 -mx-4 border-t border-slate-100 dark:border-slate-800 max-h-[620px] overflow-y-auto">
              {visibleLessons.map((lesson) => {
                const isSelected = activeLesson.id === lesson.id;
                const reviewed = completedLessonIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedLessonId(lesson.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors flex items-start gap-3 cursor-pointer ${
                      isSelected
                        ? "bg-emerald-50/80 dark:bg-emerald-950/40"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {reviewed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Circle
                          className={`w-4 h-4 ${
                            isSelected
                              ? "text-emerald-500"
                              : "text-slate-300 dark:text-slate-600"
                          }`}
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-400">
                        <span className="truncate">
                          {lesson.category ? `${lesson.category} • ` : ""}
                          {LEVEL_META[lesson.level].shortLabel} • Lesson{" "}
                          {lesson.order}
                        </span>
                        <span className="font-mono tabular-nums shrink-0">
                          {lesson.readMinutes}m
                        </span>
                      </div>
                      <p
                        className={`text-sm font-extrabold mt-0.5 leading-snug ${
                          isSelected
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-slate-900 dark:text-white"
                        }`}
                      >
                        {lesson.title}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* RIGHT LESSON READER */}
        <article className="lg:col-span-8 card-surface p-5 sm:p-8 space-y-7">
          {/* Header */}
          <div className="space-y-3 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${trackTheme.badgeBg}`}
              >
                {trackMeta.emoji} {trackMeta.name}
                {activeLesson.category ? ` • ${activeLesson.category}` : ""} •{" "}
                {LEVEL_META[activeLesson.level].label} • ~
                {activeLesson.readMinutes} min
              </span>

              <button
                type="button"
                onClick={() => onToggleLessonCompleted(activeLesson.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer ${
                  isLessonReviewed
                    ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isLessonReviewed ? "Completed (+35 XP)" : "Mark Complete (+35 XP)"}
              </button>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
              {activeLesson.title}
            </h2>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {activeLesson.subtitle}
            </p>
            <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed pt-1">
              <InlineMarkdown text={activeLesson.summary} />
            </p>

            {/* DAG Prerequisites Chips (Algorithms Track) */}
            {algorithmPrereqs.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  Prerequisites:
                </span>
                {algorithmPrereqs.map((node) => {
                  const done = completedLessonIds.includes(node.lessonId);
                  return (
                    <button
                      key={node.lessonId}
                      type="button"
                      onClick={() => handleJumpToLesson(node.lessonId)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        done
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:border-emerald-500"
                          : "bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400"
                      }`}
                    >
                      {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                      {node.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Learning Objectives */}
          {activeLesson.learningObjectives &&
            activeLesson.learningObjectives.length > 0 && (
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  What You&apos;ll Master
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200 list-disc pl-4 marker:text-emerald-500">
                  {activeLesson.learningObjectives.map((obj, idx) => (
                    <li key={idx}>
                      <InlineMarkdown text={obj} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

          {/* Intuition Callout */}
          {activeLesson.intuition && (
            <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border-2 border-indigo-200 dark:border-indigo-800 p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                <Lightbulb className="w-4 h-4" />
                First-Principles Intuition: {activeLesson.intuition.title}
              </div>
              <p className="text-sm text-indigo-950 dark:text-indigo-100 leading-relaxed">
                <InlineMarkdown text={activeLesson.intuition.body} />
              </p>
            </div>
          )}

          {/* Visual Mental Model Diagram */}
          {activeLesson.visual && (
            <AlgorithmDiagram visual={activeLesson.visual} />
          )}

          {/* Visual Architecture Diagram (All Tracks) */}
          <DesignPatternDiagram lessonId={activeLesson.id} />
          <SystemDesignDiagram lessonId={activeLesson.id} />
          <GenAiDiagram lessonId={activeLesson.id} />
          <LessonDiagram diagramId={activeLesson.id} />

          {/* Key Takeaways */}
          <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-5 space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Core Staff+ Takeaways
            </h3>
            <ul className="space-y-2 text-sm text-slate-800 dark:text-slate-100">
              {activeLesson.keyTakeaways.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">
                    <InlineMarkdown text={point} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Compact Section Jump Pills (3+ Sections) */}
          {activeLesson.sections.length >= 3 && (
            <nav
              aria-label="Lesson sections"
              className="flex flex-wrap items-center gap-1.5"
            >
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mr-1">
                Jump to:
              </span>
              {activeLesson.sections.map((sec, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    document
                      .getElementById(`lesson-section-${idx}`)
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 transition cursor-pointer"
                >
                  {sec.heading}
                </button>
              ))}
            </nav>
          )}

          {/* Main Sections */}
          <div className="space-y-6">
            {activeLesson.sections.map((section, idx) => (
              <section
                key={idx}
                id={`lesson-section-${idx}`}
                className="space-y-3 scroll-mt-6"
              >
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  {section.heading}
                </h3>
                <p className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                  <InlineMarkdown text={section.body} />
                </p>

                {section.diagramId && (
                  <LessonDiagram diagramId={section.diagramId} compact />
                )}

                {section.steps && section.steps.length > 0 && (
                  <ol className="space-y-2 pl-5 list-decimal text-sm text-slate-700 dark:text-slate-200">
                    {section.steps.map((step, sIdx) => (
                      <li key={sIdx} className="leading-relaxed pl-1">
                        <InlineMarkdown text={step} />
                      </li>
                    ))}
                  </ol>
                )}

                {section.table && (
                  <div className="overflow-x-auto rounded-xl border-2 border-slate-200 dark:border-slate-800">
                    {section.table.caption && (
                      <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-xs font-extrabold text-slate-600 dark:text-slate-300">
                        <InlineMarkdown text={section.table.caption} />
                      </div>
                    )}
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200">
                        <tr>
                          {section.table.headers.map((h, hIdx) => (
                            <th
                              key={hIdx}
                              className="px-3.5 py-2.5 font-extrabold border-b border-slate-200 dark:border-slate-700"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
                        {section.table.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3.5 py-2.5 align-top leading-snug ${
                                  cIdx === 0
                                    ? "font-bold text-slate-900 dark:text-white"
                                    : ""
                                }`}
                              >
                                <InlineMarkdown text={cell} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.codeTabs && section.codeTabs.length > 0 && (
                  <CodeTabs tabs={section.codeTabs} />
                )}

                {section.code && (
                  <CodeBlock
                    language={section.code.language}
                    title={section.code.title}
                    code={section.code.snippet}
                  />
                )}

                {section.callout && (
                  <div
                    className={`rounded-xl p-4 border text-sm space-y-1 ${
                      section.callout.type === "warning"
                        ? "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-950 dark:text-rose-100"
                        : "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-100"
                    }`}
                  >
                    <div className="text-xs font-extrabold uppercase tracking-wider">
                      <InlineMarkdown text={section.callout.title} />
                    </div>
                    <p className="leading-relaxed text-xs sm:text-sm">
                      <InlineMarkdown text={section.callout.body} />
                    </p>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Glossary / Key Terminology */}
          {activeLesson.glossary && activeLesson.glossary.length > 0 && (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-5 space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Key Terminology &amp; Invariants
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeLesson.glossary.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3 space-y-1"
                  >
                    <dt className="text-xs font-extrabold text-slate-900 dark:text-white">
                      <InlineMarkdown text={item.term} />
                    </dt>
                    <dd className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <InlineMarkdown text={item.definition} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Interview Script */}
          {activeLesson.interviewScript && (
            <div className="rounded-2xl bg-slate-900 dark:bg-slate-950 text-white p-5 space-y-2 border-2 border-slate-800">
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <MessageSquareQuote className="w-4 h-4" />
                30-Second Staff+ Interview Script (Say This Aloud)
              </div>
              <p className="text-sm leading-relaxed text-slate-200 italic">
                &ldquo;<InlineMarkdown text={activeLesson.interviewScript} />&rdquo;
              </p>
            </div>
          )}

          {/* Interview Pitfalls */}
          {activeLesson.interviewPitfalls.length > 0 && (
            <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-5 space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Common Interview Pitfalls
              </h3>
              <ul className="space-y-1.5 text-sm text-rose-950 dark:text-rose-100 list-disc pl-4">
                {activeLesson.interviewPitfalls.map((p, idx) => (
                  <li key={idx}>
                    <InlineMarkdown text={p} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Quick Check Quiz */}
          {activeLesson.quickCheck.length > 0 && (
            <div className="space-y-4 pt-4 border-t-2 border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-500" />
                  Concept Quick Check
                </h3>
                {activeLesson.quickCheck.some(
                  (_, qIdx) =>
                    quizAnswers[`${activeLesson.id}:${qIdx}`] !== undefined
                ) && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuizAnswers((prev) => {
                        const next = { ...prev };
                        activeLesson.quickCheck.forEach((_, qIdx) => {
                          delete next[`${activeLesson.id}:${qIdx}`];
                        });
                        return next;
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Quiz
                  </button>
                )}
              </div>
              {activeLesson.quickCheck.map((q, qIdx) => {
                const key = `${activeLesson.id}:${qIdx}`;
                const picked = quizAnswers[key];
                const answered = picked !== undefined;
                return (
                  <div
                    key={key}
                    className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 space-y-3"
                  >
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {qIdx + 1}. <InlineMarkdown text={q.question} />
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isPicked = picked === optIdx;
                        const isRight = optIdx === q.correctIndex;
                        let cls =
                          "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-emerald-400";
                        if (answered) {
                          if (isRight) {
                            cls =
                              "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200";
                          } else if (isPicked) {
                            cls =
                              "bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200";
                          }
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={answered}
                            onClick={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [key]: optIdx,
                              }))
                            }
                            className={`p-3 rounded-xl border-2 text-left text-xs sm:text-sm font-bold transition cursor-pointer ${cls}`}
                          >
                            <InlineMarkdown text={opt} />
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        💡 <InlineMarkdown text={q.explanation} />
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Authoritative References */}
          {activeLesson.references && activeLesson.references.length > 0 && (
            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Authoritative Further Reading
              </h3>
              <div className="flex flex-wrap gap-2">
                {activeLesson.references.map((ref, idx) => (
                  <a
                    key={idx}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {ref.label}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Inline AI Concept Tutor */}
          <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              Ask AI Principal Tutor About This Lesson
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={studyQuestion}
                onChange={(e) => setStudyQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAskTutor();
                }}
                placeholder="Ask a follow-up edge case or trade-off question..."
                className="flex-1 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                disabled={isAskingTutor || !studyQuestion.trim()}
                onClick={handleAskTutor}
                className="btn-3d px-4 py-2 rounded-xl bg-indigo-600 border-indigo-800 hover:bg-indigo-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {isAskingTutor ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                Ask
              </button>
            </div>
            {tutorError && (
              <div className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{tutorError}</span>
              </div>
            )}
            {tutorReply && (
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4">
                <RichMessage content={tutorReply} />
              </div>
            )}
          </div>

          {/* Unlocks Next (Algorithms DAG Progression) */}
          {algorithmUnlocks.length > 0 && (
            <div className="rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 p-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300 mr-1">
                Unlocks Next in Roadmap:
              </span>
              {algorithmUnlocks.map((node) => (
                <button
                  key={node.lessonId}
                  type="button"
                  onClick={() => {
                    onMarkLessonCompleted(activeLesson.id);
                    handleJumpToLesson(node.lessonId);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border-2 border-sky-200 dark:border-sky-800 text-xs font-extrabold text-sky-700 dark:text-sky-300 hover:border-sky-500 transition cursor-pointer"
                >
                  {node.label}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          )}

          {/* Footer Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t-2 border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleLaunchMock}
              className="btn-3d inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Practice Mock Interview on This Topic
            </button>

            {nextLesson && (
              <button
                type="button"
                onClick={() => {
                  onMarkLessonCompleted(activeLesson.id);
                  setSelectedLessonId(nextLesson.id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:border-emerald-500 cursor-pointer"
              >
                Next Lesson: {nextLesson.title.slice(0, 32)}...
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
