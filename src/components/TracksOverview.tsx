import { useState } from "react";
import { ArrowRight, BookOpen, Play } from "lucide-react";
import {
  JAVA_SPRING_PROGRESSION,
  LEVEL_META,
  QUESTION_BANK,
  TRACKS,
  getQuestionsByTrack,
  getQuestionsByTrackAndLevel,
} from "../data/curriculum";
import { LESSONS, getLessonsByTrack } from "../data/lessons";
import type {
  CompletedSession,
  DifficultyLevel,
  SessionLaunchConfig,
  TrackId,
} from "../types/interview";

import heroSystemsBlueprint from "../assets/images/hero_systems_blueprint_1796224575341.jpg";

const HERO_IMAGE_PATH = heroSystemsBlueprint;

interface TracksOverviewProps {
  onLaunchSession: (config: SessionLaunchConfig) => void;
  onOpenLessons: (track: TrackId, level?: DifficultyLevel | "all") => void;
  onBrowseTrackQuestions: (track: TrackId) => void;
  sessions: CompletedSession[];
  completedLessonIds: string[];
}

export function TracksOverview({
  onLaunchSession,
  onOpenLessons,
  onBrowseTrackQuestions,
  sessions,
  completedLessonIds,
}: TracksOverviewProps) {
  const [selectedTrack, setSelectedTrack] = useState<TrackId>("java-spring");
  const [selectedLevel, setSelectedLevel] =
    useState<DifficultyLevel>("intermediate");
  const [customTopic, setCustomTopic] = useState("");
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const matchingQuestions = getQuestionsByTrackAndLevel(
    selectedTrack,
    selectedLevel
  );

  const handleLaunchConfigured = () => {
    const trimmed = customTopic.trim();
    if (trimmed) {
      onLaunchSession({
        track: selectedTrack,
        level: selectedLevel,
        customTopic: trimmed,
      });
      return;
    }

    const pool =
      matchingQuestions.length > 0
        ? matchingQuestions
        : getQuestionsByTrack(selectedTrack);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    onLaunchSession({
      track: selectedTrack,
      level: selectedLevel,
      question: chosen,
    });
  };

  return (
    <main className="max-w-[1360px] mx-auto px-6 py-10 space-y-16">
      {/* Hero Split Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-8">
          <div className="space-y-4">
            <p className="text-xs font-medium text-slate-500">
              Live Technical Mock Interviews · Real-Time Rubric Calibration
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 leading-[1.15] text-balance max-w-2xl">
              Sharpen your engineering answers under realistic panel pressure.
            </h1>
            <p className="text-[15px] leading-relaxed text-slate-600 max-w-xl">
              Practice interactive mock sessions across Java &amp; Spring from
              foundations to JVM internals, System Design, Algorithms, DevOps,
              and AWS — with instant turn-by-turn rubric scoring and
              senior-level upgrades.
            </p>
          </div>

          {/* Interactive Session Launcher */}
          <div className="mt-8 pt-6 border-t border-slate-200 space-y-5">
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-600">
                1. Choose Interview Track
              </label>
              <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
                {TRACKS.map((track) => {
                  const active = selectedTrack === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => setSelectedTrack(track.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? "bg-white text-slate-950 shadow-xs"
                          : "text-slate-600 hover:text-slate-950"
                      }`}
                    >
                      {track.shortName}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-600">
                  2. Target Calibration Level
                </label>
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(["basic", "intermediate", "advanced"] as DifficultyLevel[]).map(
                    (lvl) => {
                      const active = selectedLevel === lvl;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setSelectedLevel(lvl)}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? "bg-white text-slate-950 shadow-xs"
                              : "text-slate-600 hover:text-slate-950"
                          }`}
                        >
                          {LEVEL_META[lvl].shortLabel}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="custom-topic-input"
                  className="block text-xs font-medium text-slate-600"
                >
                  3. Specific Focus (Optional)
                </label>
                <input
                  id="custom-topic-input"
                  type="text"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="e.g. Spring @Transactional, Kafka, VPC..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <p className="text-xs text-slate-500">
                {LEVEL_META[selectedLevel].cadence}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenLessons(selectedTrack, selectedLevel)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Review Lessons First</span>
                </button>
                <button
                  type="button"
                  onClick={handleLaunchConfigured}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Mock Interview</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Hero Visual Slot */}
        <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-slate-200 bg-[#F4F5F3] min-h-[280px]">
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE_PATH}
              alt="Architectural blueprint illustration of distributed cloud services, application tiers, and system pathways"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-100">
              <svg
                className="w-16 h-16 text-[#0369A1] mb-4"
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="8"
                  y="10"
                  width="48"
                  height="14"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <rect
                  x="8"
                  y="32"
                  width="20"
                  height="22"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <rect
                  x="36"
                  y="32"
                  width="20"
                  height="22"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M18 24V32M46 24V32M28 43H36"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
              <p className="font-display text-sm font-semibold text-slate-900">
                Systems &amp; Cloud Interview Architecture
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Five specialized tracks with live rubric evaluation
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Curriculum Coverage Strip (Full-width row below hero split) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-y border-slate-200 py-6">
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
            {completedLessonIds.length} / {LESSONS.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Study Lessons Reviewed
          </p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
            {QUESTION_BANK.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Curated Scenarios + Custom Topics
          </p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
            4
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Live Rubric Dimensions Scored per Turn
          </p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
            {sessions.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Completed Practice Sessions Saved
          </p>
        </div>
      </section>

      {/* Java & Spring Basic -> Intermediate -> Advanced Progression Ladder */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#0369A1]">
              Structured Progression · Java &amp; Spring Track
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950">
              Java &amp; Spring Roadmap: Basic to Advanced
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onBrowseTrackQuestions("java-spring")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0369A1] hover:text-[#075985] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View all {getQuestionsByTrack("java-spring").length} Java &amp; Spring drills</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {JAVA_SPRING_PROGRESSION.map((stage) => {
            const tierQuestions = getQuestionsByTrackAndLevel(
              "java-spring",
              stage.level
            );
            return (
              <div
                key={stage.level}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono font-medium text-slate-900">
                      Stage {stage.stageNumber}
                    </span>
                    <span>
                      {LEVEL_META[stage.level].shortLabel} ·{" "}
                      <span className="tabular-nums">{tierQuestions.length}</span>{" "}
                      scenarios
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-slate-950">
                      {stage.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {stage.focus}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-2 border-t border-slate-100 text-sm text-slate-700">
                    {stage.topics.map((topic) => (
                      <li key={topic} className="leading-snug">
                        {topic}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenLessons("java-spring", stage.level)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0369A1] hover:text-[#075985] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Review {LEVEL_META[stage.level].shortLabel} Lessons</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchSession({
                        track: "java-spring",
                        level: stage.level,
                        question: tierQuestions[0],
                      })
                    }
                    className="text-xs font-medium text-slate-600 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Skip to Mock
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* All 5 Tracks Directory */}
      <section className="space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            Full Technical Interview Curriculum
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950">
            Explore All Five Interview Tracks
          </h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {TRACKS.map((track, idx) => {
            const trackQuestions = getQuestionsByTrack(track.id);
            const trackLessons = getLessonsByTrack(track.id);
            const completedCount = sessions.filter(
              (s) => s.track === track.id
            ).length;
            return (
              <div
                key={track.id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-medium text-slate-900">
                      0{idx + 1}.
                    </span>
                    <span className="tabular-nums">
                      {trackLessons.length} study lessons
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {trackQuestions.length} mock questions
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {completedCount} completed
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-950">
                    {track.name}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {track.description}
                  </p>
                  <p className="text-xs text-slate-500 pt-1">
                    {track.corePillars.join("  ·  ")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenLessons(track.id, "all")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#0369A1] bg-sky-50/70 border border-sky-200 hover:bg-sky-100/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Study Lessons</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onBrowseTrackQuestions(track.id)}
                    className="px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 hover:text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Questions
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchSession({
                        track: track.id,
                        level: "intermediate",
                        question: trackQuestions[0],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Start Mock</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
