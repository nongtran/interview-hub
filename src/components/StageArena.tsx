import { useState } from "react";
import { CodeBlock } from "./CodeBlock";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crown,
  Flame,
  Mic,
  Sparkles,
  Star,
  Trophy,
  XCircle,
} from "lucide-react";
import { useProgress } from "../context/ProgressContext";
import { QUESTION_MAP } from "../data/curriculum";
import { JOURNEY_THEMES } from "../lib/themes";
import type {
  Journey,
  JourneyStage,
  SessionLaunchConfig,
} from "../types/interview";

interface StageArenaProps {
  journey: Journey;
  stage: JourneyStage;
  onExit: () => void;
  onOpenLesson: (lessonId: string) => void;
  onLaunchMock: (config: SessionLaunchConfig) => void;
}

export function StageArena({
  journey,
  stage,
  onExit,
  onOpenLesson,
  onLaunchMock,
}: StageArenaProps) {
  const { completeStage, sfx } = useProgress();
  const theme = JOURNEY_THEMES[journey.theme];
  const quizItems = stage.quizItems || [];

  const [qIdx, setQIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [earnedStars, setEarnedStars] = useState(3);
  const [shakeWrong, setShakeWrong] = useState(false);

  const isBoss = stage.type === "boss_mock";
  const linkedQuestion = stage.linkedQuestionId
    ? QUESTION_MAP[stage.linkedQuestionId]
    : undefined;

  // Lesson stage redirects smoothly or offers direct open
  if (stage.type === "lesson" && stage.lessonId) {
    return (
      <div className="max-w-2xl mx-auto py-8 space-y-5">
        <button
          type="button"
          onClick={() => {
            sfx("click");
            onExit();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Journey Map
        </button>

        <div className="card-surface p-8 space-y-5 animate-pop">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
            <BookOpen className="w-3.5 h-3.5" />
            Stage {stage.order} • Deep-Dive Lesson
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {stage.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {stage.storyIntro}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                sfx("click");
                onOpenLesson(stage.lessonId!);
              }}
              className="btn-3d px-6 py-3.5 rounded-2xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Open Full Lesson (+{stage.xpReward} XP)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentItem = quizItems[qIdx];

  const handleSelectOption = (idx: number) => {
    if (pickedOpt !== null || !currentItem) return;
    setPickedOpt(idx);
    const isCorrect = idx === currentItem.correctIndex;
    if (isCorrect) {
      sfx("correct");
      setCorrectCount((c) => c + 1);
      setCombo((c) => c + 1);
    } else {
      sfx("wrong");
      setCombo(0);
      setShakeWrong(true);
      window.setTimeout(() => setShakeWrong(false), 380);
    }
  };

  const handleNext = () => {
    sfx("click");
    if (qIdx + 1 < quizItems.length) {
      setQIdx((i) => i + 1);
      setPickedOpt(null);
      return;
    }

    const scorePct =
      quizItems.length > 0
        ? Math.round((correctCount / quizItems.length) * 100)
        : 100;
    const stars = scorePct >= 90 ? 3 : scorePct >= 60 ? 2 : 1;
    const xp = Math.round(stage.xpReward * (scorePct >= 60 ? 1 : 0.6));
    setEarnedStars(stars);
    setEarnedXp(xp);
    completeStage({
      stageId: stage.id,
      xpEarned: xp,
      stars,
      scorePercent: scorePct,
    });
    sfx("victory");
    setFinished(true);
  };

  if (finished || !currentItem) {
    const scorePct =
      quizItems.length > 0
        ? Math.round((correctCount / quizItems.length) * 100)
        : 100;

    return (
      <div className="max-w-xl mx-auto py-8">
        <div className="card-surface p-8 text-center space-y-5 animate-pop">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-amber-100 dark:bg-amber-950/60 text-amber-500 mx-auto">
            {isBoss ? (
              <Crown className="w-11 h-11" />
            ) : (
              <Trophy className="w-11 h-11" />
            )}
          </div>

          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-9 h-9 transition-all ${
                  earnedStars >= s
                    ? "text-amber-400 fill-amber-400 scale-110"
                    : "text-slate-200 dark:text-slate-700"
                }`}
              />
            ))}
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {isBoss ? "Boss Challenge Cleared!" : "Stage Complete!"}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {stage.title} • {correctCount}/{quizItems.length} correct (
              {scorePct}%)
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm font-black">
            <Sparkles className="w-4 h-4" />+{earnedXp} XP Earned
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            {linkedQuestion && (
              <button
                type="button"
                onClick={() => {
                  sfx("click");
                  onLaunchMock({
                    track: linkedQuestion.track,
                    level: linkedQuestion.level,
                    question: linkedQuestion,
                  });
                }}
                className="btn-3d w-full py-3.5 rounded-2xl bg-violet-600 border-violet-800 hover:bg-violet-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                Practice Live / Timed Mock Defense →
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                sfx("click");
                onExit();
              }}
              className="btn-3d w-full py-3.5 rounded-2xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-sm cursor-pointer"
            >
              Return to Journey Map
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Top Arena HUD */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            sfx("click");
            onExit();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Exit Stage
        </button>

        <div className="flex items-center gap-3 text-xs font-extrabold">
          {combo >= 2 && (
            <span className="px-2.5 py-1 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-300 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 fill-current" />
              {combo}x Streak
            </span>
          )}
          <span className="text-slate-500 dark:text-slate-400">
            Challenge {qIdx + 1} / {quizItems.length}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${theme.progressBar}`}
          style={{
            width: `${Math.round(((qIdx + (pickedOpt !== null ? 1 : 0)) / quizItems.length) * 100)}%`,
          }}
        />
      </div>

      {/* Boss Banner if boss_mock */}
      {isBoss && stage.bossTaunt && (
        <div
          className={`rounded-2xl p-4 text-white border-b-4 ${theme.bannerBg} ${theme.bannerBorder} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
        >
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-white/80 flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-300" />
              {stage.bossTitle} • {stage.bossRole}
            </div>
            <p className="text-sm font-bold italic">
              &ldquo;{stage.bossTaunt}&rdquo;
            </p>
          </div>
          {linkedQuestion && (
            <button
              type="button"
              onClick={() => {
                sfx("click");
                onLaunchMock({
                  track: linkedQuestion.track,
                  level: linkedQuestion.level,
                  question: linkedQuestion,
                });
              }}
              className="shrink-0 px-3.5 py-2 rounded-xl bg-white text-slate-900 hover:bg-amber-50 font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" />
              Jump to Full Mock
            </button>
          )}
        </div>
      )}

      {/* Main Challenge Card */}
      <div
        className={`card-surface p-6 sm:p-8 space-y-5 animate-pop ${
          shakeWrong ? "animate-shake" : ""
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${theme.badgeBg}`}
          >
            {currentItem.category}
          </span>
          <span className="text-xs font-bold text-slate-400">
            {journey.title} ({journey.tierLabel})
          </span>
        </div>

        {currentItem.scenario && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 p-4 text-sm text-amber-950 dark:text-amber-200">
            <strong className="font-extrabold">Scenario: </strong>
            {currentItem.scenario}
          </div>
        )}

        {currentItem.codeSnippet && (
          <CodeBlock
            language={journey.track === "java-spring" ? "java" : "typescript"}
            code={currentItem.codeSnippet}
            className="my-0"
          />
        )}

        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
          {currentItem.question}
        </h3>

        <div className="space-y-2.5">
          {currentItem.options.map((opt, idx) => {
            const isPicked = pickedOpt === idx;
            const isRight = idx === currentItem.correctIndex;
            let cls =
              "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-400 text-slate-800 dark:text-slate-100";
            if (pickedOpt !== null) {
              if (isRight) {
                cls =
                  "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200";
              } else if (isPicked) {
                cls =
                  "bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200";
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={pickedOpt !== null}
                onClick={() => handleSelectOption(idx)}
                className={`btn-3d w-full p-4 rounded-2xl border-2 text-left font-bold text-sm sm:text-[15px] flex items-start gap-3 cursor-pointer disabled:cursor-default ${cls}`}
              >
                <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="leading-snug flex-1">{opt}</span>
                {pickedOpt !== null && isRight && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                )}
                {pickedOpt !== null && isPicked && !isRight && (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Rich Explanation + Staff+ Takeaway */}
        {pickedOpt !== null && (
          <div className="space-y-3 pt-4 border-t-2 border-slate-100 dark:border-slate-800 animate-pop">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong className="font-extrabold text-slate-900 dark:text-white">
                Why:{" "}
              </strong>
              {currentItem.explanation}
            </div>
            <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 p-4 text-xs sm:text-sm text-indigo-950 dark:text-indigo-200 leading-relaxed">
              <strong className="font-extrabold">⭐ Staff/Principal Upgrade: </strong>
              {currentItem.staffTakeaway}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="btn-3d px-6 py-3 rounded-xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                {qIdx + 1 < quizItems.length
                  ? "Next Challenge"
                  : "Finish Stage"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
