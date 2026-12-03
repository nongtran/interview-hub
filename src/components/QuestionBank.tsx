import { useEffect, useMemo, useState } from "react";
import { Play, Search } from "lucide-react";
import { LEVEL_META, QUESTION_BANK, TRACKS, TRACK_MAP } from "../data/curriculum";
import type {
  DifficultyLevel,
  InterviewQuestion,
  SessionLaunchConfig,
  TrackId,
} from "../types/interview";

interface QuestionBankProps {
  initialTrackFilter: TrackId | "all";
  onLaunchSession: (config: SessionLaunchConfig) => void;
}

export function QuestionBank({
  initialTrackFilter,
  onLaunchSession,
}: QuestionBankProps) {
  const [trackFilter, setTrackFilter] = useState<TrackId | "all">(
    initialTrackFilter
  );
  const [levelFilter, setLevelFilter] = useState<DifficultyLevel | "all">("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(QUESTION_BANK[0].id);

  useEffect(() => {
    setTrackFilter(initialTrackFilter);
  }, [initialTrackFilter]);

  const filteredQuestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return QUESTION_BANK.filter((q) => {
      if (trackFilter !== "all" && q.track !== trackFilter) return false;
      if (levelFilter !== "all" && q.level !== levelFilter) return false;
      if (!normalized) return true;
      return (
        q.title.toLowerCase().includes(normalized) ||
        q.subtopic.toLowerCase().includes(normalized) ||
        q.prompt.toLowerCase().includes(normalized) ||
        q.expectedConcepts.some((c) => c.toLowerCase().includes(normalized))
      );
    });
  }, [trackFilter, levelFilter, query]);

  const activeQuestion: InterviewQuestion | undefined =
    filteredQuestions.find((q) => q.id === selectedId) || filteredQuestions[0];

  return (
    <main className="max-w-[1360px] mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">
            Curated Technical Scenarios · {filteredQuestions.length} of{" "}
            {QUESTION_BANK.length} shown
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Question Bank
          </h1>
        </div>

        {/* Search input */}
        <div className="relative w-full lg:w-80">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, annotations, AWS services..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
          />
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setTrackFilter("all")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              trackFilter === "all"
                ? "bg-white text-slate-950 shadow-xs"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            All Tracks
          </button>
          {TRACKS.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => setTrackFilter(track.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                trackFilter === track.id
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              {track.shortName}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(["all", "basic", "intermediate", "advanced"] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                levelFilter === lvl
                  ? "bg-white text-slate-950 shadow-xs"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              {lvl === "all" ? "All Levels" : LEVEL_META[lvl].shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Two-column Bank & Inspector */}
      {filteredQuestions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-slate-900">
            No matching questions found
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Try clearing your search query or switching to a different track or
            difficulty tier.
          </p>
          <button
            type="button"
            onClick={() => {
              setTrackFilter("all");
              setLevelFilter("all");
              setQuery("");
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question List */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
            {filteredQuestions.map((q) => {
              const isSelected = activeQuestion?.id === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setSelectedId(q.id)}
                  className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                    isSelected ? "bg-sky-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                    <span>
                      {TRACK_MAP[q.track].shortName} · {q.subtopic} ·{" "}
                      <span className="font-medium text-slate-700">
                        {LEVEL_META[q.level].shortLabel}
                      </span>
                    </span>
                    <span className="font-mono tabular-nums shrink-0">
                      {q.estimatedMinutes} min
                    </span>
                  </div>
                  <p
                    className={`font-display text-[15px] font-semibold mt-1 leading-snug ${
                      isSelected ? "text-[#0369A1]" : "text-slate-950"
                    }`}
                  >
                    {q.title}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail Inspector */}
          {activeQuestion && (
            <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div className="space-y-2">
                <p className="text-xs text-slate-500">
                  {TRACK_MAP[activeQuestion.track].name} ·{" "}
                  {LEVEL_META[activeQuestion.level].label} ·{" "}
                  <span className="font-mono tabular-nums">
                    ~{activeQuestion.estimatedMinutes} min
                  </span>
                </p>
                <h2 className="font-display text-xl font-bold text-slate-950 leading-snug">
                  {activeQuestion.title}
                </h2>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500">
                  Interview Prompt
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeQuestion.prompt}
                </p>
              </div>

              <div className="space-y-2 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500">
                  What the Interviewer Evaluates
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeQuestion.interviewerIntent}
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-500">
                  Target Concepts Checked in Live Rubric
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4 marker:text-slate-400">
                  {activeQuestion.expectedConcepts.map((concept) => (
                    <li key={concept}>{concept}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() =>
                    onLaunchSession({
                      track: activeQuestion.track,
                      level: activeQuestion.level,
                      question: activeQuestion,
                    })
                  }
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Practice This Question</span>
                </button>
              </div>
            </aside>
          )}
        </div>
      )}
    </main>
  );
}
