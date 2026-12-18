import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Lock,
  Play,
  Search,
  Sparkles,
  Star,
  Unlock,
  X,
  Zap,
} from "lucide-react";
import {
  getJourneyCompletion,
  isStageUnlocked,
  useProgress,
} from "../context/ProgressContext";
import { FLAGSHIP_TRACKS, TRACK_MAP } from "../data/curriculum";
import { JOURNEYS } from "../data/journeys";
import { JOURNEY_THEMES } from "../lib/themes";
import type {
  Journey,
  JourneyStage,
  StageType,
  TrackId,
} from "../types/interview";

interface JourneyMapProps {
  onPlayStage: (journey: Journey, stage: JourneyStage) => void;
}

const STAGE_ICON: Record<StageType, React.ReactNode> = {
  lesson: <BookOpen className="w-6 h-6" />,
  concept_drill: <Zap className="w-6 h-6" />,
  incident_case: <AlertTriangle className="w-6 h-6" />,
  boss_mock: <Crown className="w-7 h-7" />,
};

const STAGE_LABEL: Record<StageType, string> = {
  lesson: "Deep-Dive Lesson",
  concept_drill: "Concept & Trap Drill",
  incident_case: "Production Incident",
  boss_mock: "Boss Mock Defense",
};

const NODE_OFFSETS = [
  "translate-x-0",
  "translate-x-8 sm:translate-x-14",
  "-translate-x-8 sm:-translate-x-14",
  "translate-x-0",
];

export function JourneyMap({ onPlayStage }: JourneyMapProps) {
  const { progress, updateSettings, sfx } = useProgress();

  const [viewMode, setViewMode] = useState<"catalog" | "player">("catalog");
  const [selectedTrack, setSelectedTrack] = useState<"ALL" | TrackId>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeJourneyId, setActiveJourneyId] = useState<string>(() => {
    const inProgress = JOURNEYS.find((j) => {
      const s = getJourneyCompletion(j, progress);
      return s.completed > 0 && s.completed < s.total;
    });
    return inProgress?.id || JOURNEYS[0].id;
  });

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {
      "java-spring": true,
      "system-design": true,
      "ai-agents": true,
      "ai-sdlc": true,
      fde: true,
    }
  );

  const filteredJourneys = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return JOURNEYS.filter((j) => {
      if (selectedTrack !== "ALL" && j.track !== selectedTrack) return false;
      if (!q) return true;
      return (
        j.title.toLowerCase().includes(q) ||
        j.subtitle.toLowerCase().includes(q) ||
        j.sourceInspiration.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        j.tierLabel.toLowerCase().includes(q)
      );
    });
  }, [selectedTrack, searchQuery]);

  const pillarGroups = useMemo(() => {
    return FLAGSHIP_TRACKS.map((track) => ({
      track,
      journeys: filteredJourneys.filter((j) => j.track === track.id),
    })).filter((g) => g.journeys.length > 0);
  }, [filteredJourneys]);

  const activeJourney = useMemo(
    () => JOURNEYS.find((j) => j.id === activeJourneyId) || JOURNEYS[0],
    [activeJourneyId]
  );

  const activeTrackGroup = useMemo(() => {
    const siblings = JOURNEYS.filter((j) => j.track === activeJourney.track);
    const index = siblings.findIndex((j) => j.id === activeJourney.id);
    return {
      track: TRACK_MAP[activeJourney.track],
      siblings,
      index,
    };
  }, [activeJourney]);

  const openJourney = (journeyId: string) => {
    sfx("click");
    setActiveJourneyId(journeyId);
    setViewMode("player");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const toggleGroup = (trackId: string) => {
    sfx("click");
    setExpandedGroups((prev) => ({ ...prev, [trackId]: !prev[trackId] }));
  };

  const isSearching = searchQuery.trim().length > 0;

  const freeExploreButton = (
    <button
      type="button"
      onClick={() => {
        sfx("click");
        updateSettings({ freeExplore: !progress.settings.freeExplore });
      }}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-all shrink-0 cursor-pointer ${
        progress.settings.freeExplore
          ? "bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-300"
          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400"
      }`}
      title="Unlock all stages freely so you can jump straight to any Staff+ topic"
    >
      {progress.settings.freeExplore ? (
        <>
          <Unlock className="w-3.5 h-3.5" /> Free Explore: ON
        </>
      ) : (
        <>
          <Lock className="w-3.5 h-3.5" /> Guided Order
        </>
      )}
    </button>
  );

  // =========================================================================
  // VIEW 2: FOCUSED S-CURVE JOURNEY PLAYER
  // =========================================================================
  if (viewMode === "player") {
    const theme = JOURNEY_THEMES[activeJourney.theme];
    const stats = getJourneyCompletion(activeJourney, progress);

    const nextPlayableStage =
      activeJourney.stages.find((s, idx) => {
        const unlocked = isStageUnlocked(activeJourney, idx, progress);
        const done =
          Boolean(progress.completedStages[s.id]) ||
          (s.type === "lesson" &&
            s.lessonId &&
            progress.completedLessonIds.includes(s.lessonId));
        return unlocked && !done;
      }) || activeJourney.stages[0];

    const prevSibling =
      activeTrackGroup.index > 0
        ? activeTrackGroup.siblings[activeTrackGroup.index - 1]
        : null;
    const nextSibling =
      activeTrackGroup.index >= 0 &&
      activeTrackGroup.index < activeTrackGroup.siblings.length - 1
        ? activeTrackGroup.siblings[activeTrackGroup.index + 1]
        : null;

    return (
      <div className="space-y-5">
        {/* Sticky Top Bar */}
        <div className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-2 border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                sfx("click");
                setViewMode("catalog");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-extrabold transition-colors shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              All Journeys
            </button>

            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 truncate">
              <span>{activeTrackGroup.track.emoji}</span>
              <span className="truncate">{activeTrackGroup.track.name}</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold">
                {activeTrackGroup.index + 1}/{activeTrackGroup.siblings.length}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!prevSibling}
              onClick={() => prevSibling && openJourney(prevSibling.id)}
              title={prevSibling ? prevSibling.title : undefined}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-400 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Prev</span>
            </button>
            <button
              type="button"
              disabled={!nextSibling}
              onClick={() => nextSibling && openJourney(nextSibling.id)}
              title={nextSibling ? nextSibling.title : undefined}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-400 disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            {freeExploreButton}
          </div>
        </div>

        {/* Active Journey Hero Banner */}
        <div
          className={`rounded-3xl p-5 sm:p-6 text-white border-b-4 shadow-lg ${theme.bannerBg} ${theme.bannerBorder}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{activeJourney.sourceInspiration}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex flex-wrap items-center gap-2.5">
                <span>{activeJourney.emoji}</span>
                <span>{activeJourney.title}</span>
                <span className="text-sm font-bold bg-black/20 px-2.5 py-0.5 rounded-lg">
                  {activeJourney.tierLabel}
                </span>
              </h2>
              <p className="text-sm sm:text-base text-white/90 max-w-2xl">
                {activeJourney.description}
              </p>
            </div>

            <div className="shrink-0 flex sm:flex-col items-center justify-between sm:justify-center gap-3 bg-black/20 backdrop-blur-sm rounded-2xl p-3.5 text-center min-w-[155px]">
              <div>
                <div className="text-[11px] font-semibold text-white/80 uppercase tracking-wider">
                  Progress
                </div>
                <div className="text-2xl font-black leading-tight">
                  {stats.percent}%
                </div>
                <div className="text-[11px] text-white/85 flex items-center justify-center gap-1 mt-0.5">
                  <Crown className="w-3.5 h-3.5 text-amber-300" />
                  <span className="truncate max-w-[130px]">
                    {activeJourney.trophyName}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx("click");
                  onPlayStage(activeJourney, nextPlayableStage);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-white text-slate-900 hover:bg-amber-50 font-extrabold text-xs sm:text-sm shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                {stats.completed === 0
                  ? "Start Now"
                  : stats.completed < stats.total
                    ? `Stage ${nextPlayableStage.order}`
                    : "Replay"}
              </button>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/20 text-xs sm:text-sm text-white/90 flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0 text-amber-200" />
            <span className="italic">{activeJourney.storySetting}</span>
          </div>
        </div>

        {/* Interactive S-Curve Winding Path */}
        <div className="card-surface p-6 sm:p-10 relative overflow-hidden">
          <div className="max-w-lg mx-auto relative">
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-10 bottom-10 -translate-x-1/2 w-1.5 rounded-full bg-gradient-to-b from-slate-200 via-slate-300 to-slate-200 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800"
            />

            <div className="space-y-10 relative z-10">
              {activeJourney.stages.map((stage, idx) => {
                const unlocked = isStageUnlocked(activeJourney, idx, progress);
                const record = progress.completedStages[stage.id];
                const lessonDone =
                  stage.type === "lesson" &&
                  stage.lessonId &&
                  progress.completedLessonIds.includes(stage.lessonId);
                const isCompleted = Boolean(record) || Boolean(lessonDone);
                const starsEarned = record?.stars || (lessonDone ? 3 : 0);

                const isNextCurrent =
                  unlocked &&
                  !isCompleted &&
                  activeJourney.stages.slice(0, idx).every((prev) => {
                    return (
                      Boolean(progress.completedStages[prev.id]) ||
                      (prev.type === "lesson" &&
                        prev.lessonId &&
                        progress.completedLessonIds.includes(prev.lessonId))
                    );
                  });

                const offsetClass = NODE_OFFSETS[idx % NODE_OFFSETS.length];
                const isBoss = stage.type === "boss_mock";

                return (
                  <div
                    key={stage.id}
                    className={`flex flex-col items-center ${offsetClass}`}
                  >
                    {isNextCurrent && (
                      <div className="mb-2 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider shadow-md animate-bounce">
                        Next Stage!
                      </div>
                    )}

                    <div className="flex items-center gap-4 sm:gap-5 w-full max-w-md justify-center">
                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          sfx("click");
                          onPlayStage(activeJourney, stage);
                        }}
                        aria-label={`Play ${stage.title}`}
                        className={`relative shrink-0 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer ${
                          isBoss ? "w-24 h-24" : "w-20 h-20"
                        } ${
                          unlocked
                            ? `${theme.nodeBg} ${theme.nodeBorder} text-white border-b-[6px] active:border-b-0 active:translate-y-1.5 shadow-lg ${
                                isNextCurrent ? `ring-4 ${theme.nodeRing}` : ""
                              }`
                            : "bg-slate-200 dark:bg-slate-800 border-b-[6px] border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed"
                        }`}
                      >
                        {isCompleted ? (
                          <div className="flex flex-col items-center">
                            {isBoss ? (
                              <Crown className="w-8 h-8 text-amber-200" />
                            ) : (
                              <Check className="w-8 h-8 stroke-[3]" />
                            )}
                          </div>
                        ) : unlocked ? (
                          STAGE_ICON[stage.type]
                        ) : (
                          <Lock className="w-6 h-6" />
                        )}

                        <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-extrabold flex items-center justify-center shadow-sm">
                          {isBoss ? "👑" : stage.order}
                        </span>
                      </button>

                      <div
                        onClick={() => {
                          if (!unlocked) return;
                          sfx("click");
                          onPlayStage(activeJourney, stage);
                        }}
                        className={`flex-1 rounded-2xl p-3.5 sm:p-4 border-2 transition-all ${
                          unlocked
                            ? "cursor-pointer bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 shadow-sm"
                            : "bg-slate-50 dark:bg-slate-900/50 border-slate-200/70 dark:border-slate-800/70 opacity-70"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-extrabold uppercase tracking-wider ${theme.textAccent}`}
                          >
                            {STAGE_LABEL[stage.type]}
                          </span>
                          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md">
                            +{stage.xpReward} XP
                          </span>
                        </div>
                        <h4 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base mt-0.5">
                          {stage.title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {stage.subtitle} • ~{stage.estimatedMinutes} min
                        </p>

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((starNum) => (
                              <Star
                                key={starNum}
                                className={`w-4 h-4 ${
                                  starsEarned >= starNum
                                    ? "text-amber-400 fill-amber-400"
                                    : "text-slate-200 dark:text-slate-700"
                                }`}
                              />
                            ))}
                          </div>

                          {unlocked && (
                            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                              <Play className="w-3.5 h-3.5 fill-current" />
                              {isCompleted ? "Replay" : "Start"}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 1: PILLAR CATALOG VIEW
  // =========================================================================
  const resumeStats = getJourneyCompletion(activeJourney, progress);
  const resumeTheme = JOURNEY_THEMES[activeJourney.theme];

  return (
    <div className="space-y-5">
      {/* Quick-Resume Active Journey Card */}
      <div
        className={`rounded-2xl p-4 sm:p-5 text-white border-b-4 shadow-md ${resumeTheme.bannerBg} ${resumeTheme.bannerBorder}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-white/80">
              Continue where you left off
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xl">{activeJourney.emoji}</span>
              <h2 className="text-lg sm:text-xl font-extrabold truncate">
                {activeJourney.title}
              </h2>
              <span className="text-xs font-bold bg-black/20 px-2 py-0.5 rounded-md shrink-0">
                {activeJourney.tierLabel}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3 max-w-sm">
              <div className="flex-1 h-2 bg-black/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-500"
                  style={{ width: `${resumeStats.percent}%` }}
                />
              </div>
              <span className="text-xs font-bold text-white/90 shrink-0">
                {resumeStats.completed}/{resumeStats.total} stages
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openJourney(activeJourney.id)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-amber-50 font-extrabold text-sm shadow-md active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Open Journey
          </button>
        </div>
      </div>

      {/* Search + Track Filter + Free Explore */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${JOURNEYS.length} Staff+ journeys by topic, source, or tier...`}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          {freeExploreButton}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                sfx("click");
                setSelectedTrack("ALL");
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border-2 cursor-pointer ${
                selectedTrack === "ALL"
                  ? "bg-slate-900 text-white border-slate-900 dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950 shadow-sm"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300"
              }`}
            >
              All Pillars ({JOURNEYS.length})
            </button>
            {FLAGSHIP_TRACKS.map((t) => {
              const active = selectedTrack === t.id;
              const count = JOURNEYS.filter((j) => j.track === t.id).length;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    sfx("click");
                    setSelectedTrack(t.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border-2 cursor-pointer ${
                    active
                      ? "bg-slate-900 text-white border-slate-900 dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950 shadow-sm"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                  }`}
                >
                  {t.emoji} {t.shortName} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pillar Accordions */}
      {pillarGroups.length === 0 ? (
        <div className="card-surface p-8 text-center space-y-2">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
            No matching journeys found.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedTrack("ALL");
            }}
            className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {pillarGroups.map(({ track, journeys }) => {
            const isOpen =
              isSearching ||
              selectedTrack !== "ALL" ||
              Boolean(expandedGroups[track.id]);
            const completedCount = journeys.filter(
              (j) => getJourneyCompletion(j, progress).percent === 100
            ).length;

            return (
              <section
                key={track.id}
                className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => toggleGroup(track.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl leading-none shrink-0">
                      {track.emoji}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base truncate">
                        {track.name}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {journeys.length} journeys (L5 → L7+)
                        {completedCount > 0 && (
                          <span className="text-emerald-600 dark:text-emerald-400">
                            {" "}
                            • {completedCount}/{journeys.length} completed
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="p-3.5 pt-1 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {journeys.map((journey) => {
                      const jStats = getJourneyCompletion(journey, progress);
                      const jTheme = JOURNEY_THEMES[journey.theme];
                      const isCurrent = journey.id === activeJourney.id;

                      return (
                        <button
                          key={journey.id}
                          type="button"
                          onClick={() => openJourney(journey.id)}
                          className={`group text-left p-3.5 rounded-xl border-2 transition-all flex flex-col justify-between cursor-pointer ${
                            isCurrent
                              ? "border-slate-900 dark:border-emerald-400 bg-slate-50/80 dark:bg-slate-800/70 shadow-sm"
                              : "border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600"
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-1.5">
                              <span className="text-xl leading-none">
                                {journey.emoji}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${jTheme.badgeBg}`}
                              >
                                {journey.tierLabel}
                              </span>
                            </div>
                            <h4 className="font-extrabold text-slate-900 dark:text-white text-sm leading-snug group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                              {journey.title}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                              {journey.subtitle}
                            </p>
                          </div>

                          <div className="mt-3">
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                              <span>
                                {jStats.completed}/{jStats.total} stages
                              </span>
                              <span className="flex items-center gap-0.5 text-amber-500">
                                <Star className="w-3 h-3 fill-amber-400" />
                                {jStats.stars}/{jStats.maxStars}
                              </span>
                            </div>
                            <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${jTheme.progressBar}`}
                                style={{ width: `${jStats.percent}%` }}
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
