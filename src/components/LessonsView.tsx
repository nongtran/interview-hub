import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  Loader2,
  Play,
  Send,
} from "lucide-react";
import { LEVEL_META, QUESTION_BANK, TRACKS, TRACK_MAP } from "../data/curriculum";
import { LESSONS, getLessonsByTrack, type Lesson } from "../data/lessons";
import type {
  DifficultyLevel,
  SessionLaunchConfig,
  TrackId,
} from "../types/interview";
import { requestLessonAnswer } from "../services/aiClient";
import { RichMessage } from "../utils/markdown";

interface LessonsViewProps {
  initialTrack: TrackId;
  initialLevel?: DifficultyLevel | "all";
  completedLessonIds: string[];
  onToggleLessonCompleted: (lessonId: string) => void;
  onMarkLessonCompleted: (lessonId: string) => void;
  onStartMockFromLesson: (config: SessionLaunchConfig) => void;
}

export function LessonsView({
  initialTrack,
  initialLevel = "all",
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
    () => getLessonsByTrack(initialTrack)[0]?.id ?? LESSONS[0].id
  );

  // Interactive quick-check answers keyed by `${lessonId}:${qIdx}`
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  // Inline AI concept tutor state
  const [studyQuestion, setStudyQuestion] = useState("");
  const [tutorReply, setTutorReply] = useState<string | null>(null);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [isAskingTutor, setIsAskingTutor] = useState(false);

  useEffect(() => {
    setSelectedTrack(initialTrack);
    setLevelFilter(initialLevel);
    const trackLessons = getLessonsByTrack(initialTrack);
    const firstMatch =
      initialLevel === "all"
        ? trackLessons[0]
        : trackLessons.find((l) => l.level === initialLevel) || trackLessons[0];
    if (firstMatch) {
      setSelectedLessonId(firstMatch.id);
    }
  }, [initialTrack, initialLevel]);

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

  // Reset inline tutor box when switching lessons
  useEffect(() => {
    setStudyQuestion("");
    setTutorReply(null);
    setTutorError(null);
  }, [activeLesson.id]);

  const trackReviewedCount = trackLessons.filter((l) =>
    completedLessonIds.includes(l.id)
  ).length;
  const totalReviewedCount = completedLessonIds.length;
  const isLessonReviewed = completedLessonIds.includes(activeLesson.id);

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
    <main className="max-w-[1360px] mx-auto px-6 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">
            Step 1: Review Concepts · Step 2: Practice Mock Interview ·{" "}
            <span className="font-mono tabular-nums text-slate-700">
              {totalReviewedCount} / {LESSONS.length}
            </span>{" "}
            lessons reviewed
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Study Lessons
          </h1>
        </div>

        {/* Track Segmented Selector */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => {
                setSelectedTrack(track.id);
                setLevelFilter("all");
                const first = getLessonsByTrack(track.id)[0];
                if (first) setSelectedLessonId(first.id);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedTrack === track.id
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              {track.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Left Syllabus Index + Right Lesson Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDEBAR: Track Lesson Index */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-900">
                  {TRACK_MAP[selectedTrack].name}
                </span>
                <span className="font-mono tabular-nums text-slate-600">
                  {trackReviewedCount} / {trackLessons.length} reviewed
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0284C7] rounded-full transition-all duration-200"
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

            {/* Level Filter inside Track */}
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
              {(["all", "basic", "intermediate", "advanced"] as const).map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      levelFilter === lvl
                        ? "bg-white text-slate-950 shadow-xs"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    {lvl === "all" ? "All" : LEVEL_META[lvl].shortLabel}
                  </button>
                )
              )}
            </div>

            {/* Lesson List */}
            <div className="divide-y divide-slate-100 -mx-5 border-t border-slate-100">
              {visibleLessons.map((lesson) => {
                const isSelected = activeLesson.id === lesson.id;
                const reviewed = completedLessonIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedLessonId(lesson.id)}
                    className={`w-full text-left px-5 py-3.5 transition-colors flex items-start gap-3 cursor-pointer ${
                      isSelected ? "bg-sky-50/70" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {reviewed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Circle
                          className={`w-4 h-4 ${
                            isSelected ? "text-[#0284C7]" : "text-slate-300"
                          }`}
                        />
                      )}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs text-slate-500">
                        <span className="font-mono tabular-nums">
                          0{lesson.order}
                        </span>{" "}
                        · {LEVEL_META[lesson.level].shortLabel} ·{" "}
                        <span className="font-mono tabular-nums">
                          {lesson.readMinutes} min
                        </span>
                      </p>
                      <p
                        className={`font-display text-sm font-semibold leading-snug ${
                          isSelected ? "text-[#0369A1]" : "text-slate-900"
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

        {/* RIGHT READER: Active Lesson Content + Recall Check + Mock Launch */}
        <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
          {/* Lesson Header */}
          <header className="space-y-3 pb-6 border-b border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                {TRACK_MAP[activeLesson.track].name} ·{" "}
                <span className="font-medium text-slate-800">
                  {LEVEL_META[activeLesson.level].label}
                </span>{" "}
                ·{" "}
                <span className="font-mono tabular-nums">
                  {activeLesson.readMinutes} min review
                </span>
              </p>
              <button
                type="button"
                onClick={() => onToggleLessonCompleted(activeLesson.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isLessonReviewed
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-white text-slate-700 border-slate-300 hover:border-slate-400"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isLessonReviewed ? "Reviewed" : "Mark as Reviewed"}</span>
              </button>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 text-balance">
              {activeLesson.title}
            </h2>
            <p className="text-[15px] text-slate-600 leading-relaxed">
              {activeLesson.summary}
            </p>
          </header>

          {/* Key Takeaways */}
          <section className="space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-950">
              Core Takeaways to Remember
            </h3>
            <ul className="space-y-2 text-[15px] text-slate-700 list-disc pl-5 marker:text-[#0284C7]">
              {activeLesson.keyTakeaways.map((point, idx) => (
                <li key={idx} className="leading-relaxed">
                  {point}
                </li>
              ))}
            </ul>
          </section>

          {/* Concept Sections & Code Snippets */}
          <section className="space-y-6 pt-6 border-t border-slate-200">
            {activeLesson.sections.map((section, idx) => (
              <div key={idx} className="space-y-2.5">
                <h3 className="font-display text-lg font-semibold text-slate-950">
                  {section.heading}
                </h3>
                <p className="text-[15px] text-slate-700 leading-relaxed">
                  {section.body}
                </p>
                {section.code && (
                  <RichMessage
                    content={`\`\`\`${section.code.language}\n${section.code.snippet}\n\`\`\``}
                  />
                )}
              </div>
            ))}
          </section>

          {/* Common Interview Pitfalls */}
          <section className="space-y-3 pt-6 border-t border-slate-200">
            <h3 className="font-display text-sm font-bold text-slate-950">
              Common Interview Pitfalls to Avoid
            </h3>
            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5 marker:text-amber-600">
              {activeLesson.interviewPitfalls.map((pitfall, idx) => (
                <li key={idx} className="leading-relaxed">
                  {pitfall}
                </li>
              ))}
            </ul>
          </section>

          {/* Interactive Quick Knowledge Check */}
          <section className="space-y-5 pt-6 border-t border-slate-200">
            <div>
              <h3 className="font-display text-base font-bold text-slate-950">
                Quick Knowledge Check
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Test your recall before entering the mock interview room.
              </p>
            </div>

            <div className="space-y-6">
              {activeLesson.quickCheck.map((item, qIdx) => {
                const key = `${activeLesson.id}:${qIdx}`;
                const picked = quizAnswers[key];
                const hasAnswered = picked !== undefined;
                const isCorrect = picked === item.correctIndex;

                return (
                  <div key={key} className="space-y-3">
                    <p className="text-sm font-semibold text-slate-900 leading-snug">
                      {qIdx + 1}. {item.question}
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {item.options.map((opt, oIdx) => {
                        const isPickedOption = picked === oIdx;
                        const isRightOption = oIdx === item.correctIndex;
                        let buttonStyle =
                          "bg-white border-slate-200 text-slate-700 hover:border-slate-400";
                        if (hasAnswered) {
                          if (isRightOption) {
                            buttonStyle =
                              "bg-emerald-50 border-emerald-300 text-emerald-950 font-medium";
                          } else if (isPickedOption) {
                            buttonStyle =
                              "bg-amber-50 border-amber-300 text-amber-950";
                          } else {
                            buttonStyle =
                              "bg-slate-50/50 border-slate-200 text-slate-500";
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [key]: oIdx,
                              }))
                            }
                            className={`w-full text-left px-4 py-2.5 text-sm rounded-lg border transition-colors cursor-pointer ${buttonStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {hasAnswered && (
                      <div
                        className={`p-3.5 rounded-lg border text-xs leading-relaxed flex items-start gap-2.5 ${
                          isCorrect
                            ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                            : "bg-amber-50/70 border-amber-200 text-amber-950"
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <span className="font-semibold">
                            {isCorrect ? "Correct: " : "Key Clarification: "}
                          </span>
                          {item.explanation}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Inline AI Concept Clarifier */}
          <section className="space-y-3 pt-6 border-t border-slate-200">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-950">
                Need a Concept Clarified Before Mocking?
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ask any follow-up question about this lesson for a concise staff-level explanation.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={studyQuestion}
                onChange={(e) => setStudyQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleAskTutor();
                  }
                }}
                placeholder={`Ask about ${activeLesson.title.split(",")[0]}...`}
                className="flex-1 px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAskTutor}
                disabled={isAskingTutor || !studyQuestion.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isAskingTutor ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Explain</span>
              </button>
            </div>

            {tutorError && (
              <p className="text-xs text-red-700">{tutorError}</p>
            )}

            {tutorReply && (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <RichMessage content={tutorReply} />
              </div>
            )}
          </section>

          {/* Reference Sources */}
          {activeLesson.references && activeLesson.references.length > 0 && (
            <section className="space-y-2.5 pt-6 border-t border-slate-200">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500">
                Reference Sources
              </h3>
              <div className="flex flex-wrap gap-2">
                {activeLesson.references.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-700 bg-slate-50 hover:bg-sky-50 hover:text-[#0369A1] border border-slate-200 hover:border-sky-200 rounded-lg transition-colors"
                  >
                    <span>{ref.label}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Transition Footer -> Start Mock Interview */}
          <footer className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-slate-500">
                Next Step · Apply This Lesson Live
              </p>
              <p className="font-display text-sm font-semibold text-slate-950">
                {linkedQuestion ? linkedQuestion.title : activeLesson.title}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {nextLesson && (
                <button
                  type="button"
                  onClick={() => {
                    onMarkLessonCompleted(activeLesson.id);
                    setSelectedLessonId(nextLesson.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Next Lesson</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={handleLaunchMock}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Mock Interview</span>
              </button>
            </div>
          </footer>
        </article>
      </div>
    </main>
  );
}
