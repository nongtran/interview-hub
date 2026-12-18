import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Brain,
  Check,
  ChevronDown,
  ExternalLink,
  MessageSquare,
  Play,
  RotateCw,
  Search,
  ShieldAlert,
  Sparkles,
  StickyNote,
} from "lucide-react";
import { useProgress } from "../context/ProgressContext";
import {
  DEFAULT_SEEDED_SRS_IDS,
  FLAGSHIP_TRACKS,
  LEVEL_META,
  QUESTION_BANK,
  QUESTION_MAP,
  SECONDARY_TRACKS,
  TRACK_MAP,
} from "../data/curriculum";
import { JOURNEY_THEMES } from "../lib/themes";
import type {
  DifficultyLevel,
  InterviewQuestion,
  SessionLaunchConfig,
  TrackId,
} from "../types/interview";
import { RichMessage } from "../utils/markdown";

interface QuestionBankProps {
  initialTrackFilter: TrackId | "all";
  initialSubTab?: "bank" | "srs";
  onLaunchSession: (config: SessionLaunchConfig) => void;
}

export function QuestionBank({
  initialTrackFilter,
  initialSubTab = "bank",
  onLaunchSession,
}: QuestionBankProps) {
  const {
    progress,
    dueSrsCount,
    toggleSrsCard,
    reviewSrsCard,
    saveQuestionNote,
    sfx,
  } = useProgress();

  const [subTab, setSubTab] = useState<"bank" | "srs">(initialSubTab);
  const [trackFilter, setTrackFilter] = useState<TrackId | "all">(
    initialTrackFilter
  );
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | "all">(
    "all"
  );
  const [onlyRfc, setOnlyRfc] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(
    "js-adv-hikari-jpa-locking"
  );

  // Answer disclosure toggles
  const [showSeniorAnswer, setShowSeniorAnswer] = useState(true);
  const [showStaffUpgrade, setShowStaffUpgrade] = useState(true);

  // SRS Review state
  const [srsFlipped, setSrsFlipped] = useState(false);

  useEffect(() => {
    setTrackFilter(initialTrackFilter);
  }, [initialTrackFilter]);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const filteredQuestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return QUESTION_BANK.filter((q) => {
      if (trackFilter !== "all" && q.track !== trackFilter) return false;
      if (levelFilter !== "all" && q.level !== levelFilter) return false;
      if (onlyRfc && !q.isRfcDefense) return false;
      if (!normalized) return true;
      return (
        q.title.toLowerCase().includes(normalized) ||
        q.subtopic.toLowerCase().includes(normalized) ||
        q.prompt.toLowerCase().includes(normalized) ||
        q.expectedConcepts.some((c) => c.toLowerCase().includes(normalized))
      );
    });
  }, [trackFilter, levelFilter, onlyRfc, query]);

  const activeQuestion: InterviewQuestion | undefined =
    filteredQuestions.find((q) => q.id === selectedId) || filteredQuestions[0];

  // SRS Deck computed lists
  const srsEntries = Object.values(progress.srsDeck).filter(
    (c) => Boolean(QUESTION_MAP[c.questionId])
  );
  const dueCards = useMemo(() => {
    const now = Date.now();
    return srsEntries
      .filter((c) => c.nextReviewAt <= now)
      .sort((a, b) => a.box - b.box);
  }, [srsEntries]);

  const masteredCount = srsEntries.filter((c) => c.box >= 4).length;
  const activeSrsMeta = dueCards[0] || null;
  const activeSrsQuestion = activeSrsMeta
    ? QUESTION_MAP[activeSrsMeta.questionId]
    : null;

  const handleSrsGrade = (remembered: boolean) => {
    if (!activeSrsQuestion) return;
    sfx(remembered ? "correct" : "wrong");
    reviewSrsCard(activeSrsQuestion.id, remembered);
    setSrsFlipped(false);
  };

  return (
    <div className="space-y-6">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Interview Q&amp;A &amp; Smart SRS
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {QUESTION_BANK.length} curated scenarios with Senior vs.
            Staff/Principal model answers, personal notes, and Leitner Box 1→5
            spaced repetition.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              sfx("click");
              setSubTab("bank");
            }}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all cursor-pointer ${
              subTab === "bank"
                ? "bg-emerald-500 border-emerald-700 text-white btn-3d"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            📚 Q&amp;A Bank ({QUESTION_BANK.length})
          </button>
          <button
            type="button"
            onClick={() => {
              sfx("click");
              setSrsFlipped(false);
              setSubTab("srs");
            }}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === "srs"
                ? "bg-indigo-600 border-indigo-800 text-white btn-3d"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            <Brain className="w-4 h-4" />
            <span>SRS Flashcards</span>
            {dueSrsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">
                {dueSrsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SUB-TAB 2: SMART LEITNER SRS FLASHCARD REVIEW                     */}
      {/* ================================================================= */}
      {subTab === "srs" && (
        <div className="space-y-6">
          <div className="card-surface p-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-3 py-1 rounded-full mb-2">
                  <Brain className="w-3.5 h-3.5" />
                  Spaced Repetition System (Leitner Box 1 → 5)
                </div>
                <h2 className="text-xl sm:text-2xl font-black">
                  Staff+ Active Recall Deck
                </h2>
                <p className="text-xs sm:text-sm text-white/85 mt-1 max-w-xl">
                  Pre-seeded with {DEFAULT_SEEDED_SRS_IDS.length} high-yield
                  Staff/Principal Q&amp;As across all {FLAGSHIP_TRACKS.length}{" "}
                  flagship pillars. Recall the core mechanism and Staff+
                  trade-off aloud before flipping (+15 XP per card).
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 shrink-0 text-center">
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-xl font-black">{dueCards.length}</div>
                  <div className="text-[11px] text-white/80 font-bold">
                    Due Now
                  </div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-xl font-black">{srsEntries.length}</div>
                  <div className="text-[11px] text-white/80 font-bold">
                    In Deck
                  </div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-xl font-black">{masteredCount}</div>
                  <div className="text-[11px] text-white/80 font-bold">
                    Mastered
                  </div>
                </div>
              </div>
            </div>
          </div>

          {activeSrsQuestion && activeSrsMeta ? (
            <div className="card-surface p-6 sm:p-8 max-w-3xl mx-auto space-y-5 animate-pop">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
                  Box {activeSrsMeta.box} / 5 • {dueCards.length} due left
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {TRACK_MAP[activeSrsQuestion.track].emoji}{" "}
                  {TRACK_MAP[activeSrsQuestion.track].name} •{" "}
                  {LEVEL_META[activeSrsQuestion.level].shortLabel}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-snug">
                  {activeSrsQuestion.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeSrsQuestion.prompt}
                </p>
              </div>

              {!srsFlipped ? (
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      sfx("click");
                      setSrsFlipped(true);
                    }}
                    className="btn-3d w-full py-4 rounded-2xl bg-indigo-600 border-indigo-800 hover:bg-indigo-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4" />
                    Reveal Senior vs. Staff/Principal Answer
                  </button>
                </div>
              ) : (
                <div className="space-y-4 pt-4 border-t-2 border-slate-100 dark:border-slate-800 animate-pop">
                  {activeSrsQuestion.seniorAnswer && (
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 border border-slate-200 dark:border-slate-700 space-y-1.5">
                      <div className="text-xs font-extrabold uppercase text-slate-500 dark:text-slate-400">
                        Solid Senior (L5) Answer
                      </div>
                      <RichMessage content={activeSrsQuestion.seniorAnswer} />
                    </div>
                  )}

                  {activeSrsQuestion.staffUpgrade && (
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-4 border border-emerald-200 dark:border-emerald-800 space-y-1.5">
                      <div className="text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        Staff / Principal (L6/L7+) Upgrade
                      </div>
                      <RichMessage content={activeSrsQuestion.staffUpgrade} />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <div className="text-xs font-extrabold uppercase text-slate-500 dark:text-slate-400">
                      Key Rubric Checkpoints
                    </div>
                    <ul className="space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 list-disc pl-4">
                      {activeSrsQuestion.expectedConcepts.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSrsGrade(false)}
                      className="btn-3d py-3.5 rounded-xl bg-rose-500 border-rose-700 hover:bg-rose-400 text-white font-extrabold text-sm cursor-pointer"
                    >
                      Needs Review (Box 1)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSrsGrade(true)}
                      className="btn-3d py-3.5 rounded-xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      Nailed It (+15 XP)
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="card-surface p-10 text-center space-y-3 max-w-xl mx-auto">
              <div className="text-5xl">🎉</div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                All Due SRS Cards Reviewed!
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Your deck has {srsEntries.length} Staff+ questions scheduled for
                optimal retention. Browse the Q&amp;A Bank to add more cards or
                jump into a Live Mock Interview.
              </p>
              <button
                type="button"
                onClick={() => setSubTab("bank")}
                className="btn-3d px-5 py-2.5 rounded-xl bg-emerald-500 border-emerald-700 text-white font-extrabold text-sm cursor-pointer"
              >
                Browse Q&amp;A Bank
              </button>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 1: FULL INTERVIEW Q&A BANK                                */}
      {/* ================================================================= */}
      {subTab === "bank" && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="card-surface p-4 space-y-3">
            <div className="flex flex-col md:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search HikariCP, Virtual Threads, MCP, DDIA, SDD, DORA, OWASP..."
                  className="w-full pl-10 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(["all", "basic", "intermediate", "advanced"] as const).map(
                  (lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        sfx("click");
                        setLevelFilter(lvl);
                      }}
                      className={`px-3 py-2 text-xs font-extrabold rounded-xl border-2 transition-colors cursor-pointer ${
                        levelFilter === lvl
                          ? "bg-slate-900 text-white border-slate-900 dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950"
                          : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      {lvl === "all" ? "All Levels" : LEVEL_META[lvl].shortLabel}
                    </button>
                  )
                )}
                <button
                  type="button"
                  onClick={() => {
                    sfx("click");
                    setOnlyRfc((v) => !v);
                  }}
                  className={`px-3 py-2 text-xs font-extrabold rounded-xl border-2 transition-colors cursor-pointer ${
                    onlyRfc
                      ? "bg-violet-600 text-white border-violet-700"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                  }`}
                >
                  🛡️ RFC Defense
                </button>
              </div>
            </div>

            {/* Track Pills: Flagship spotlighted + Secondary clearly labeled */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  sfx("click");
                  setTrackFilter("all");
                }}
                className={`px-3 py-1.5 text-xs font-extrabold rounded-xl border-2 transition-colors cursor-pointer ${
                  trackFilter === "all"
                    ? "bg-emerald-500 text-white border-emerald-600"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-transparent hover:border-slate-300"
                }`}
              >
                All ({QUESTION_BANK.length})
              </button>
              {FLAGSHIP_TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => {
                    sfx("click");
                    setTrackFilter(track.id);
                  }}
                  className={`px-3 py-1.5 text-xs font-extrabold rounded-xl border-2 transition-colors cursor-pointer ${
                    trackFilter === track.id
                      ? "bg-emerald-500 text-white border-emerald-600"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-transparent hover:border-slate-300"
                  }`}
                >
                  {track.emoji} {track.shortName}
                </button>
              ))}
              <span className="text-[11px] font-bold text-slate-400 px-1">
                | More:
              </span>
              {SECONDARY_TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => {
                    sfx("click");
                    setTrackFilter(track.id);
                  }}
                  className={`px-2.5 py-1.5 text-xs font-bold rounded-xl border-2 transition-colors cursor-pointer ${
                    trackFilter === track.id
                      ? "bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 border-slate-900 dark:border-sky-500"
                      : "bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-400"
                  }`}
                >
                  {track.emoji} {track.shortName}
                </button>
              ))}
            </div>
          </div>

          {/* Master / Detail Split */}
          {filteredQuestions.length === 0 ? (
            <div className="card-surface p-10 text-center space-y-3">
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                No matching questions found
              </p>
              <button
                type="button"
                onClick={() => {
                  setTrackFilter("all");
                  setLevelFilter("all");
                  setOnlyRfc(false);
                  setQuery("");
                }}
                className="btn-3d px-4 py-2 text-xs font-extrabold text-white bg-emerald-500 border-emerald-700 rounded-xl cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Question List */}
              <div className="lg:col-span-5 card-surface divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden max-h-[760px] overflow-y-auto">
                {filteredQuestions.map((q) => {
                  const isSelected = activeQuestion?.id === q.id;
                  const inSrs = Boolean(progress.srsDeck[q.id]);
                  const hasNote = Boolean(progress.questionNotes[q.id]);
                  const tMeta = TRACK_MAP[q.track];
                  const tTheme = JOURNEY_THEMES[tMeta.theme];

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        sfx("click");
                        setSelectedId(q.id);
                      }}
                      className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-emerald-50/80 dark:bg-emerald-950/40"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span
                          className={`px-2 py-0.5 rounded-md font-extrabold ${tTheme.badgeBg}`}
                        >
                          {tMeta.emoji} {tMeta.shortName}
                        </span>
                        <div className="flex items-center gap-1.5 text-slate-400">
                          {q.isRfcDefense && (
                            <span className="px-1.5 py-0.5 rounded bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 font-extrabold text-[10px]">
                              RFC
                            </span>
                          )}
                          {inSrs && (
                            <BookmarkCheck className="w-3.5 h-3.5 text-indigo-500" />
                          )}
                          {hasNote && (
                            <StickyNote className="w-3.5 h-3.5 text-amber-500" />
                          )}
                          <span className="font-mono font-bold">
                            {LEVEL_META[q.level].shortLabel}
                          </span>
                        </div>
                      </div>
                      <p
                        className={`font-extrabold text-sm mt-1.5 leading-snug ${
                          isSelected
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-slate-900 dark:text-white"
                        }`}
                      >
                        {q.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {q.subtopic} • ~{q.estimatedMinutes} min
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right Detailed Q&A Inspector */}
              {activeQuestion && (
                <aside className="lg:col-span-7 card-surface p-5 sm:p-6 space-y-5">
                  {/* Title & Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                        <span>
                          {TRACK_MAP[activeQuestion.track].emoji}{" "}
                          {TRACK_MAP[activeQuestion.track].name}
                        </span>
                        <span>•</span>
                        <span>{LEVEL_META[activeQuestion.level].label}</span>
                        {activeQuestion.isRfcDefense && (
                          <span className="px-2 py-0.5 rounded-md bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 font-extrabold">
                            Principal RFC Defense
                          </span>
                        )}
                      </div>
                      <h2 className="text-xl font-black text-slate-900 dark:text-white leading-snug">
                        {activeQuestion.title}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        sfx("click");
                        toggleSrsCard(activeQuestion.id);
                      }}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer ${
                        progress.srsDeck[activeQuestion.id]
                          ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
                      }`}
                    >
                      {progress.srsDeck[activeQuestion.id] ? (
                        <>
                          <BookmarkCheck className="w-4 h-4" /> In SRS Deck
                        </>
                      ) : (
                        <>
                          <Bookmark className="w-4 h-4" /> Add to SRS
                        </>
                      )}
                    </button>
                  </div>

                  {/* Prompt */}
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Interview Prompt
                    </h3>
                    <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
                      {activeQuestion.prompt}
                    </p>
                  </div>

                  {/* Senior vs Staff/Principal Answers */}
                  {activeQuestion.seniorAnswer && (
                    <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowSeniorAnswer((v) => !v)}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                          ✅ Solid Senior (L5) Model Answer
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform ${
                            showSeniorAnswer ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {showSeniorAnswer && (
                        <div className="p-4">
                          <RichMessage content={activeQuestion.seniorAnswer} />
                        </div>
                      )}
                    </div>
                  )}

                  {activeQuestion.staffUpgrade && (
                    <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowStaffUpgrade((v) => !v)}
                        className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4" />
                          Staff / Principal (L6/L7+) Differentiator Answer
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-emerald-500 transition-transform ${
                            showStaffUpgrade ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {showStaffUpgrade && (
                        <div className="px-4 pb-4">
                          <RichMessage content={activeQuestion.staffUpgrade} />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Target Concepts */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Rubric Checkpoints Evaluated
                    </h3>
                    <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200 list-disc pl-4 marker:text-emerald-500">
                      {activeQuestion.expectedConcepts.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Red Flags & Follow-up Probes */}
                  {activeQuestion.redFlags &&
                    activeQuestion.redFlags.length > 0 && (
                      <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 p-4 space-y-1.5">
                        <h4 className="text-xs font-extrabold uppercase text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Interview Red Flags to Avoid
                        </h4>
                        <ul className="space-y-1 text-xs sm:text-sm text-rose-900 dark:text-rose-200 list-disc pl-4">
                          {activeQuestion.redFlags.map((rf, i) => (
                            <li key={i}>{rf}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {activeQuestion.followUpProbes &&
                    activeQuestion.followUpProbes.length > 0 && (
                      <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 p-4 space-y-1.5">
                        <h4 className="text-xs font-extrabold uppercase text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5" />
                          Likely Principal Follow-Up Probes
                        </h4>
                        <ul className="space-y-1 text-xs sm:text-sm text-indigo-950 dark:text-indigo-100 list-disc pl-4">
                          {activeQuestion.followUpProbes.map((probe, i) => (
                            <li key={i}>{probe}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {/* Personal Notes (Auto-Saved) */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <label
                      htmlFor="qa-personal-note"
                      className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5"
                    >
                      <StickyNote className="w-3.5 h-3.5 text-amber-500" />
                      My Personal Interview Notes &amp; Real-World Story Anchor
                    </label>
                    <textarea
                      id="qa-personal-note"
                      rows={2}
                      value={progress.questionNotes[activeQuestion.id] || ""}
                      onChange={(e) =>
                        saveQuestionNote(activeQuestion.id, e.target.value)
                      }
                      placeholder="Jot down a real production story, metric, or trade-off from your own experience..."
                      className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {/* Authoritative Reference + Launch Mock Buttons */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    {activeQuestion.sourceUrl ? (
                      <a
                        href={activeQuestion.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {activeQuestion.sourceLabel || "Authoritative Source"}
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        {activeQuestion.interviewerIntent.slice(0, 65)}...
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          sfx("click");
                          onLaunchSession({
                            track: activeQuestion.track,
                            level: activeQuestion.level,
                            question: activeQuestion,
                            preferredMode: "self-eval",
                          });
                        }}
                        className="px-3.5 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:border-emerald-500 cursor-pointer"
                      >
                        Timed Self-Eval
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx("click");
                          onLaunchSession({
                            track: activeQuestion.track,
                            level: activeQuestion.level,
                            question: activeQuestion,
                          });
                        }}
                        className="btn-3d inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white bg-emerald-500 border-emerald-700 hover:bg-emerald-400 rounded-xl cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Practice Mock Interview
                      </button>
                    </div>
                  </div>
                </aside>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
