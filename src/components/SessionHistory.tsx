import { useMemo, useState } from "react";
import { Play, Trash2 } from "lucide-react";
import { LEVEL_META, TRACKS, TRACK_MAP } from "../data/curriculum";
import type { CompletedSession, TrackId } from "../types/interview";
import { RichMessage } from "../utils/markdown";
import { formatDateShort, formatDuration } from "../utils/storage";

interface SessionHistoryProps {
  sessions: CompletedSession[];
  onDeleteSession: (sessionId: string) => void;
  onStartNewSession: () => void;
}

export function SessionHistory({
  sessions,
  onDeleteSession,
  onStartNewSession,
}: SessionHistoryProps) {
  const [trackFilter, setTrackFilter] = useState<TrackId | "all">("all");
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(
    sessions[0]?.id ?? null
  );

  const filtered = useMemo(() => {
    if (trackFilter === "all") return sessions;
    return sessions.filter((s) => s.track === trackFilter);
  }, [sessions, trackFilter]);

  const activeSession =
    filtered.find((s) => s.id === selectedSessionId) || filtered[0] || null;

  const avgScore = useMemo(() => {
    if (sessions.length === 0) return null;
    const sum = sessions.reduce(
      (acc, s) => acc + (s.debrief?.overallScore || 0),
      0
    );
    return (sum / sessions.length).toFixed(1);
  }, [sessions]);

  const totalMinutes = useMemo(() => {
    const secs = sessions.reduce((acc, s) => acc + s.durationSeconds, 0);
    return Math.round(secs / 60);
  }, [sessions]);

  if (sessions.length === 0) {
    return (
      <main className="max-w-[1360px] mx-auto px-6 py-16">
        <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-950">
            No completed sessions yet
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Finish a mock interview and generate your end-of-session debrief
            report to build a track-by-track record of your scores, strengths,
            and study priorities.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartNewSession}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Start First Mock Interview</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1360px] mx-auto px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">
            Saved Locally in Browser · {sessions.length} Completed Sessions
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Session History
          </h1>
        </div>
        <button
          type="button"
          onClick={onStartNewSession}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>New Mock Session</span>
        </button>
      </div>

      {/* Summary metrics strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-y border-slate-200 py-5">
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
            {sessions.length}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Sessions Completed</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
            {avgScore ? `${avgScore} / 5.0` : "—"}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Average Debrief Score</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
            {totalMinutes} min
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Total Practice Time</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-950 tabular-nums">
            {new Set(sessions.map((s) => s.track)).size} / 5
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Tracks Practiced</p>
        </div>
      </section>

      {/* Track filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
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

      {/* Archive Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No completed sessions in this track yet.
            </div>
          ) : (
            filtered.map((session) => {
              const selected = activeSession?.id === session.id;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => setSelectedSessionId(session.id)}
                  className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                    selected ? "bg-sky-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {TRACK_MAP[session.track].shortName} ·{" "}
                      {LEVEL_META[session.level].shortLabel}
                    </span>
                    <span className="font-mono tabular-nums text-slate-900 font-semibold">
                      {session.debrief.overallScore.toFixed(1)} / 5.0
                    </span>
                  </div>
                  <p className="font-display text-sm font-semibold text-slate-950 mt-1 line-clamp-2">
                    {session.questionTitle}
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5">
                    {session.debrief.calibration} ·{" "}
                    {formatDateShort(session.completedAt)} ·{" "}
                    <span className="font-mono tabular-nums">
                      {formatDuration(session.durationSeconds)}
                    </span>
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Session Inspector */}
        {activeSession && (
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="space-y-1">
                <p className="text-xs text-slate-500">
                  {TRACK_MAP[activeSession.track].name} ·{" "}
                  {LEVEL_META[activeSession.level].label} ·{" "}
                  {formatDateShort(activeSession.completedAt)}
                </p>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  {activeSession.questionTitle}
                </h2>
                <p className="text-sm font-medium text-[#0369A1]">
                  Calibration: {activeSession.debrief.calibration} (
                  <span className="font-mono tabular-nums">
                    {activeSession.debrief.overallScore.toFixed(1)} / 5.0
                  </span>
                  )
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteSession(activeSession.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 border border-slate-200 hover:border-red-200 rounded-lg transition-colors shrink-0 cursor-pointer"
                aria-label="Delete session record"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              {(
                [
                  ["Accuracy", activeSession.debrief.dimensionAverages.accuracy],
                  ["Depth", activeSession.debrief.dimensionAverages.depth],
                  ["Clarity", activeSession.debrief.dimensionAverages.clarity],
                  ["Edge Cases", activeSession.debrief.dimensionAverages.edgeCases],
                ] as const
              ).map(([label, val]) => (
                <div key={label} className="space-y-1">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="font-mono text-base font-semibold text-slate-950 tabular-nums">
                    {val.toFixed(1)} / 5
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500">
                Debrief Summary
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {activeSession.debrief.executiveSummary}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500">
                  Key Strengths
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4 marker:text-emerald-600">
                  {activeSession.debrief.topStrengths.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500">
                  Study Priorities
                </h3>
                <ul className="space-y-2 text-sm text-slate-700">
                  {activeSession.debrief.studyPlan.map((item, i) => (
                    <li key={i} className="leading-snug">
                      <span className="font-semibold text-slate-900">
                        {item.topic}
                      </span>{" "}
                      <span className="text-xs text-slate-500">
                        ({item.priority})
                      </span>
                      <span className="block text-slate-600 mt-0.5">
                        {item.action}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Transcript review */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
              <h3 className="text-xs font-semibold text-slate-500">
                Session Transcript ({activeSession.transcript.length} messages)
              </h3>
              <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
                {activeSession.transcript.map((turn) => (
                  <div
                    key={turn.id}
                    className={`p-4 rounded-lg border ${
                      turn.role === "candidate"
                        ? "bg-slate-50 border-slate-200"
                        : "bg-white border-slate-200"
                    }`}
                  >
                    <p className="text-xs font-medium text-slate-500 mb-1.5">
                      {turn.role === "candidate"
                        ? "You (Candidate)"
                        : turn.isHint
                          ? "Coach Hint"
                          : "Principal Interviewer"}
                    </p>
                    <RichMessage content={turn.content} />
                    {turn.code && turn.code.trim() && (
                      <pre className="mt-3 p-3 rounded-md bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto">
                        <code>{turn.code}</code>
                      </pre>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
