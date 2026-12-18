import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Mic,
  Play,
  Sparkles,
  Star,
  Target,
  Zap,
} from "lucide-react";
import {
  getJourneyCompletion,
  useProgress,
} from "../context/ProgressContext";
import { JOURNEYS } from "../data/journeys";
import { STUDY_GUIDES } from "../data/resources";
import {
  CALIBRATION_QUESTIONS,
  COACH_QUOTES,
  ROADMAP_TIERS,
} from "../data/roadmap";
import { JOURNEY_THEMES } from "../lib/themes";
import type {
  EngineeringTier,
  Journey,
  JourneyStage,
} from "../types/interview";

interface LearningPathViewProps {
  onPlayStage: (journey: Journey, stage: JourneyStage) => void;
  onOpenJourneyMap: () => void;
  onOpenQaSrs: () => void;
  onOpenMockInterview: () => void;
  onOpenResources: () => void;
}

export function LearningPathView({
  onPlayStage,
  onOpenJourneyMap,
  onOpenQaSrs,
  onOpenMockInterview,
  onOpenResources,
}: LearningPathViewProps) {
  const { progress, readiness, dueSrsCount, setCalibrationResult, sfx } =
    useProgress();

  const [testing, setTesting] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [scoreByTier, setScoreByTier] = useState<
    Record<EngineeringTier, number>
  >({
    senior: 0,
    staff: 0,
    principal: 0,
  });
  const [totalRight, setTotalRight] = useState(0);
  const [diagnosedTier, setDiagnosedTier] = useState<EngineeringTier | null>(
    null
  );

  const coachQuote = useMemo(() => {
    return COACH_QUOTES[
      (progress.streak + progress.completedLessonIds.length) %
        COACH_QUOTES.length
    ];
  }, [progress.streak, progress.completedLessonIds.length]);

  const activeTier: EngineeringTier = readiness.tier;

  const [selectedTierFilter, setSelectedTierFilter] = useState<"ALL" | string>(
    "ALL"
  );
  const [expandedTiers, setExpandedTiers] = useState<Record<string, boolean>>(
    () => {
      const matched =
        ROADMAP_TIERS.find((t) => t.tier === activeTier) || ROADMAP_TIERS[0];
      return { [matched.id]: true };
    }
  );

  const toggleTier = (tierId: string) => {
    sfx("click");
    setExpandedTiers((prev) => ({ ...prev, [tierId]: !prev[tierId] }));
  };

  const visibleTiers = useMemo(
    () =>
      selectedTierFilter === "ALL"
        ? ROADMAP_TIERS
        : ROADMAP_TIERS.filter((t) => t.id === selectedTierFilter),
    [selectedTierFilter]
  );

  const nextRecommendedStage = useMemo(() => {
    const orderedJourneys = [
      ...JOURNEYS.filter((j) => j.tier === activeTier),
      ...JOURNEYS.filter((j) => j.tier !== activeTier),
    ];
    for (const j of orderedJourneys) {
      for (const st of j.stages) {
        const done =
          Boolean(progress.completedStages[st.id]) ||
          (st.type === "lesson" &&
            st.lessonId &&
            progress.completedLessonIds.includes(st.lessonId));
        if (!done) {
          return { journey: j, stage: st };
        }
      }
    }
    return { journey: JOURNEYS[0], stage: JOURNEYS[0].stages[0] };
  }, [activeTier, progress.completedStages, progress.completedLessonIds]);

  const recommendedGuide = useMemo(() => {
    return (
      STUDY_GUIDES.find((g) => !progress.completedGuideIds.includes(g.id)) ||
      STUDY_GUIDES[0]
    );
  }, [progress.completedGuideIds]);

  const startCalibration = () => {
    sfx("click");
    setTesting(true);
    setQIdx(0);
    setPickedOpt(null);
    setTotalRight(0);
    setDiagnosedTier(null);
    setScoreByTier({ senior: 0, staff: 0, principal: 0 });
  };

  const currentQuestion = CALIBRATION_QUESTIONS[qIdx];

  const handleSelectAnswer = (idx: number) => {
    if (pickedOpt !== null) return;
    setPickedOpt(idx);
    const isCorrect = idx === currentQuestion.correctIndex;
    if (isCorrect) {
      sfx("correct");
      setTotalRight((r) => r + 1);
      setScoreByTier((prev) => ({
        ...prev,
        [currentQuestion.tier]: (prev[currentQuestion.tier] || 0) + 1,
      }));
    } else {
      sfx("wrong");
    }
  };

  const handleNextQuestion = () => {
    sfx("click");
    if (qIdx + 1 < CALIBRATION_QUESTIONS.length) {
      setQIdx((i) => i + 1);
      setPickedOpt(null);
    } else {
      let tier: EngineeringTier = "senior";
      if (totalRight >= 8 && scoreByTier.principal >= 2) {
        tier = "principal";
      } else if (
        totalRight >= 6 &&
        (scoreByTier.staff >= 1 || scoreByTier.principal >= 1)
      ) {
        tier = "staff";
      }
      setDiagnosedTier(tier);
      setCalibrationResult(tier, 60);
      sfx("victory");
    }
  };

  // =========================================================================
  // CALIBRATION DIAGNOSTIC TEST MODE
  // =========================================================================
  if (testing) {
    if (diagnosedTier) {
      const matchedTier =
        ROADMAP_TIERS.find((t) => t.tier === diagnosedTier) || ROADMAP_TIERS[0];
      return (
        <div className="max-w-xl mx-auto py-6">
          <div className="card-surface p-8 text-center space-y-5 animate-pop">
            <div className="text-6xl">🧭</div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
              Staff+ Diagnostic Complete ({totalRight}/
              {CALIBRATION_QUESTIONS.length} correct)
            </div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white">
              Recommended Track: {matchedTier.levelLabel}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Your personalized interview roadmap is calibrated to start at{" "}
              <strong className="text-emerald-600 dark:text-emerald-400">
                {matchedTier.title}
              </strong>
              . Free Explore is ON by default, so you can jump into any
              Senior, Staff, or Principal stage anytime.
            </p>
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 text-xs font-bold text-amber-800 dark:text-amber-200">
              🏆 Calibration Reward: +60 XP earned &amp; Readiness Rank updated!
            </div>
            <button
              type="button"
              onClick={() => setTesting(false)}
              className="btn-3d w-full py-4 rounded-2xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-base cursor-pointer"
            >
              Explore My Calibrated Roadmap →
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setTesting(false)}
            className="text-sm font-extrabold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            ← Exit Calibration Test
          </button>
          <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
            Question {qIdx + 1} / {CALIBRATION_QUESTIONS.length} •{" "}
            {currentQuestion.tier.toUpperCase()} BAR
          </span>
        </div>

        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
            style={{
              width: `${Math.round(((qIdx + 1) / CALIBRATION_QUESTIONS.length) * 100)}%`,
            }}
          />
        </div>

        <div className="card-surface p-6 sm:p-8 space-y-5 animate-pop">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
              {currentQuestion.topic}
            </span>
            <span className="text-xs font-bold uppercase text-slate-400">
              {currentQuestion.track}
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
            {currentQuestion.question}
          </h3>

          <div className="space-y-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isPicked = pickedOpt === idx;
              const isRight = idx === currentQuestion.correctIndex;
              let cls =
                "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-800 dark:text-slate-100";
              if (pickedOpt !== null) {
                if (isRight) {
                  cls =
                    "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200";
                } else if (isPicked) {
                  cls =
                    "bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200";
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={pickedOpt !== null}
                  onClick={() => handleSelectAnswer(idx)}
                  className={`btn-3d w-full p-4 rounded-2xl border-2 text-left font-bold text-sm sm:text-[15px] flex items-start gap-3 cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>

          {pickedOpt !== null && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pop">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                💡 {currentQuestion.explanation}
              </p>
              <button
                type="button"
                onClick={handleNextQuestion}
                className="btn-3d shrink-0 px-6 py-3 rounded-xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-sm cursor-pointer"
              >
                {qIdx + 1 < CALIBRATION_QUESTIONS.length
                  ? "Next Question →"
                  : "Reveal Readiness Tier!"}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* ================================================================= */}
      {/* HERO BANNER + 2-MIN CALIBRATION DIAGNOSTIC                        */}
      {/* ================================================================= */}
      <div className="rounded-3xl p-6 bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 text-white border-b-4 border-indigo-900 shadow-lg relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center text-4xl shrink-0 shadow-inner animate-float">
              🧭
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-extrabold">
                  Senior • Staff • Principal Interview Roadmap
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
                  Current Track: {readiness.label}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Master Staff+ Engineering Interviews
              </h1>
              <p className="text-xs sm:text-sm text-white/90 italic max-w-2xl">
                &ldquo;{coachQuote}&rdquo;
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={startCalibration}
            className="btn-3d shrink-0 px-5 py-3.5 rounded-2xl bg-amber-400 border-amber-600 hover:bg-amber-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            {progress.calibrationCompleted
              ? "Recalibrate Level (2m)"
              : "2-Min Level Calibration (+60 XP)"}
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* TODAY'S 20-MINUTE SMART INTERVIEW ROUTINE                         */}
      {/* ================================================================= */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-500" />
            Today&apos;s 20-Minute Smart Prep Routine (3 High-Yield Steps)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Active Recall (Leitner SRS) → Core Journey Stage (Java/Spring,
            System Design, AI Agents, AI-SDLC, FDE) → Live or Timed Mock
            Defense.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1: SRS Recall Warm-up */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-indigo-200 dark:border-indigo-900/70">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
                  Step 1 • 3 mins
                </span>
                <Brain className="w-5 h-5 text-indigo-500" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {dueSrsCount > 0
                  ? `Review ${dueSrsCount} Due Staff+ SRS Cards`
                  : "Browse Senior vs. Staff Q&A Bank"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Lock in exact trade-offs, HikariCP formulas, DDIA quorums, and
                OWASP agent defenses with Leitner spaced repetition.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx("click");
                onOpenQaSrs();
              }}
              className="btn-3d w-full py-2.5 rounded-xl bg-indigo-500 border-indigo-700 hover:bg-indigo-400 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {dueSrsCount > 0 ? "Launch SRS Review" : "Open Q&A Bank"}{" "}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Step 2: Core Journey Stage */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-emerald-300 dark:border-emerald-800 ring-2 ring-emerald-500/20">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                  Step 2 Core • 10 mins
                </span>
                <Zap className="w-5 h-5 text-amber-500 fill-amber-400" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {nextRecommendedStage.journey.emoji}{" "}
                {nextRecommendedStage.stage.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                From{" "}
                <strong className="text-slate-700 dark:text-slate-200">
                  {nextRecommendedStage.journey.title}
                </strong>{" "}
                ({nextRecommendedStage.journey.tierLabel}) • +
                {nextRecommendedStage.stage.xpReward} XP
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx("click");
                onPlayStage(
                  nextRecommendedStage.journey,
                  nextRecommendedStage.stage
                );
              }}
              className="btn-3d w-full py-2.5 rounded-xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Start Next Stage
            </button>
          </div>

          {/* Step 3: Mock Defense or Playbook Guide */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-amber-200 dark:border-amber-900/70">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-extrabold">
                  Step 3 • 7 mins
                </span>
                <Mic className="w-5 h-5 text-amber-500" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white line-clamp-1">
                Live Mock or Study Playbook
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                Practice explaining trade-offs aloud in Mock Studio (AI or
                Offline Timed Self-Eval) or read{" "}
                <span className="font-semibold">{recommendedGuide.title}</span>.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  sfx("click");
                  onOpenMockInterview();
                }}
                className="btn-3d flex-1 py-2.5 rounded-xl bg-amber-500 border-amber-700 hover:bg-amber-400 text-white font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                Mock Studio
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx("click");
                  onOpenResources();
                }}
                className="px-3 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400 font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
                title="Open Reference Library & Cheat Sheets"
              >
                <BookOpen className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3-TIER SENIOR -> STAFF -> PRINCIPAL MASTERY ROADMAP               */}
      {/* ================================================================= */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              3-Tier Engineering Mastery Roadmap (Senior L5 → Principal L7+)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Each tier spans all 5 flagship pillars (Java &amp; Spring Boot,
              System Design, AI Agents, AI-SDLC, FDE) with concrete
              &ldquo;Can-Do&rdquo; interview outcomes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx("click");
              onOpenJourneyMap();
            }}
            className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            Open Full S-Curve Journey Map →
          </button>
        </div>

        {/* Sticky Tier Filter Bar */}
        <div className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-2 border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                sfx("click");
                setSelectedTierFilter("ALL");
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border-2 cursor-pointer ${
                selectedTierFilter === "ALL"
                  ? "bg-slate-900 text-white border-slate-900 dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950 shadow-sm"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300"
              }`}
            >
              All Tiers (L5–L7+)
            </button>
            {ROADMAP_TIERS.map((tier) => {
              const active = selectedTierFilter === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => {
                    sfx("click");
                    setSelectedTierFilter(tier.id);
                    setExpandedTiers((prev) => ({ ...prev, [tier.id]: true }));
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border-2 cursor-pointer ${
                    active
                      ? "bg-slate-900 text-white border-slate-900 dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950 shadow-sm"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300"
                  }`}
                >
                  <span>{tier.emoji}</span>
                  <span>{tier.levelLabel}</span>
                  <span className="opacity-75">({tier.journeyIds.length})</span>
                </button>
              );
            })}
          </div>

          {selectedTierFilter === "ALL" && (
            <button
              type="button"
              onClick={() => {
                sfx("click");
                const allOpen = visibleTiers.every((t) => expandedTiers[t.id]);
                const next: Record<string, boolean> = {};
                for (const t of visibleTiers) next[t.id] = !allOpen;
                setExpandedTiers(next);
              }}
              className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 underline underline-offset-2 shrink-0 cursor-pointer"
            >
              {visibleTiers.every((t) => expandedTiers[t.id])
                ? "Collapse all"
                : "Expand all"}
            </button>
          )}
        </div>

        {/* Tier Accordion Cards */}
        <div className="space-y-4">
          {visibleTiers.map((tier) => {
            const theme = JOURNEY_THEMES[tier.theme];
            const tierJourneys = tier.journeyIds
              .map((id) => JOURNEYS.find((j) => j.id === id))
              .filter((j): j is Journey => Boolean(j));

            const totalStages = tierJourneys.reduce(
              (acc, j) => acc + j.stages.length,
              0
            );
            const completedStages = tierJourneys.reduce(
              (acc, j) => acc + getJourneyCompletion(j, progress).completed,
              0
            );
            const tierPct =
              totalStages > 0
                ? Math.round((completedStages / totalStages) * 100)
                : 0;
            const isRecommendedTier = tier.tier === activeTier;
            const isOpen =
              selectedTierFilter !== "ALL" || Boolean(expandedTiers[tier.id]);

            return (
              <div
                key={tier.id}
                className={`card-surface overflow-hidden transition-all ${
                  isRecommendedTier
                    ? "ring-2 ring-emerald-500 border-emerald-400 dark:border-emerald-700 shadow-md"
                    : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTier(tier.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${theme.badgeBg}`}
                      >
                        {tier.levelLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        {tier.estimatedHours}
                      </span>
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        • {tierJourneys.length} Journeys
                      </span>
                      {isRecommendedTier && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[11px] font-black">
                          ★ Your Focus Tier
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{tier.emoji}</span>
                      <span>{tier.title}</span>
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {tier.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="sm:text-right min-w-[140px]">
                      <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                        Completed: {completedStages}/{totalStages} ({tierPct}%)
                      </div>
                      <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1.5">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${theme.progressBar}`}
                          style={{ width: `${tierPct}%` }}
                        />
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                    {/* Can-Do Outcomes */}
                    <div
                      className={`rounded-2xl p-4 ${theme.softBg} space-y-1.5`}
                    >
                      <div
                        className={`text-xs font-extrabold uppercase tracking-wider ${theme.textAccent}`}
                      >
                        🎯 Interview-Ready &ldquo;Can-Do&rdquo; Milestones:
                      </div>
                      <ul className="space-y-1.5">
                        {tier.canDoStatements.map((stmt, idx) => (
                          <li
                            key={idx}
                            className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 flex items-start gap-2"
                          >
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                tierPct === 100
                                  ? "text-emerald-500"
                                  : "text-slate-400"
                              }`}
                            />
                            <span>{stmt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Journeys Grid */}
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {tierJourneys.map((journey) => {
                        const jStats = getJourneyCompletion(journey, progress);
                        const jTheme = JOURNEY_THEMES[journey.theme];
                        const nextStage =
                          journey.stages.find(
                            (s) =>
                              !progress.completedStages[s.id] &&
                              !(
                                s.type === "lesson" &&
                                s.lessonId &&
                                progress.completedLessonIds.includes(s.lessonId)
                              )
                          ) || journey.stages[0];

                        return (
                          <div
                            key={journey.id}
                            className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 transition"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-2xl">
                                    {journey.emoji}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${jTheme.badgeBg}`}
                                  >
                                    {journey.sourceInspiration.split("•")[0].trim()}
                                  </span>
                                </div>
                                <span className="text-xs font-bold text-amber-500 flex items-center gap-0.5">
                                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                                  {jStats.stars}/{jStats.maxStars}
                                </span>
                              </div>
                              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-2 leading-snug">
                                {journey.title}
                              </h4>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                                {journey.subtitle}
                              </p>
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                                <span>
                                  {jStats.completed}/{jStats.total} stages
                                </span>
                                <span>{jStats.percent}%</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  sfx("click");
                                  onPlayStage(journey, nextStage);
                                }}
                                className="btn-3d w-full py-2 rounded-xl bg-slate-900 dark:bg-emerald-500 border-slate-700 dark:border-emerald-700 text-white dark:text-slate-950 text-xs font-extrabold hover:opacity-95 flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Play className="w-3 h-3 fill-current" />
                                {jStats.completed === 0
                                  ? "Start Journey"
                                  : jStats.completed < jStats.total
                                    ? `Continue Stage ${nextStage.order}`
                                    : "Replay Journey"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
