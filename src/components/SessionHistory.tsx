import { useMemo, useState } from "react";
import { Play, Trash2 } from "lucide-react";
import { LEVEL_META, TRACKS, TRACK_MAP } from "../data/curriculum";
import type { CompletedSession, TrackId } from "../types/interview";
import { CodeBlock } from "./CodeBlock";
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
      <div className="card-surface p-10 text-center space-y-4 max-w-xl mx-auto">
        <h2 className="text-xl font-black text-slate-900 dark:text-white">
          No completed mock sessions yet
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Finish a Live Gemini AI Mock Interview or an Offline Timed Self-Eval
          session to track your calibration scores, strengths, and transcripts
          here.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onStartNewSession}
            className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 text-sm font-extrabold text-white bg-emerald-500 border-emerald-700 hover:bg-emerald-400 rounded-xl cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start First Mock Session</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary metrics strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card-surface p-4">
          <p className="font-mono text-2xl font-black text-slate-950 dark:text-white tabular-nums">
            {sessions.length}
          </p>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-0.5">
            Sessions Completed
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="font-mono text-2xl font-black text-slate-950 dark:text-white tabular-nums">
            {avgScore ? `${avgScore} / 5.0` : "—"}
          </p>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-0.5">
            Average Score
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="font-mono text-2xl font-black text-slate-950 dark:text-white tabular-nums">
            {totalMinutes} min
          </p>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-0.5">
            Total Practice Time
          </p>
        </div>
        <div className="card-surface p-4">
          <p className="font-mono text-2xl font-black text-slate-950 dark:text-white tabular-nums">
            {new Set(sessions.map((s) => s.track)).size} / {TRACKS.length}
          </p>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-0.5">
            Tracks Practiced
          </p>
        </div>
      </section>

      {/* Track filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setTrackFilter("all")}
          className={`px-3 py-1.5 text-xs font-extrabold rounded-xl border-2 transition-colors cursor-pointer ${
            trackFilter === "all"
              ? "bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950 border-slate-900 dark:border-emerald-500"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800"
          }`}
        >
          All Tracks
        </button>
        {TRACKS.map((track) => (
          <button
            key={track.id}
            type="button"
            onClick={() => setTrackFilter(track.id)}
            className={`px-3 py-1.5 text-xs font-extrabold rounded-xl border-2 transition-colors cursor-pointer ${
              trackFilter === track.id
                ? "bg-slate-900 dark:bg-emerald-500 text-white dark:text-slate-950 border-slate-900 dark:border-emerald-500"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800"
            }`}
          >
            {track.emoji} {track.shortName}
          </button>
        ))}
      </div>

      {/* Archive Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 card-surface divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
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
                  className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                    selected
                      ? "bg-emerald-50/70 dark:bg-emerald-950/40"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-bold">
                      {TRACK_MAP[session.track]?.shortName || session.track} ·{" "}
                      {LEVEL_META[session.level].shortLabel}
                      {session.mode === "self-eval" && " · Self-Eval"}
                    </span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-white font-extrabold">
                      {session.debrief.overallScore.toFixed(1)} / 5.0
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1 line-clamp-2">
                    {session.questionTitle}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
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
          <section className="lg:col-span-7 card-surface p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {TRACK_MAP[activeSession.track]?.name || activeSession.track}{" "}
                  · {LEVEL_META[activeSession.level].label} ·{" "}
                  {formatDateShort(activeSession.completedAt)}
                </p>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  {activeSession.questionTitle}
                </h2>
                <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-600 border-2 border-slate-200 dark:border-slate-700 hover:border-rose-300 rounded-xl transition-colors shrink-0 cursor-pointer"
                aria-label="Delete session record"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(
                [
                  ["Accuracy", activeSession.debrief.dimensionAverages.accuracy],
                  ["Depth", activeSession.debrief.dimensionAverages.depth],
                  ["Clarity", activeSession.debrief.dimensionAverages.clarity],
                  [
                    "Edge Cases",
                    activeSession.debrief.dimensionAverages.edgeCases,
                  ],
                ] as const
              ).map(([label, val]) => (
                <div
                  key={label}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                >
                  <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {label}
                  </p>
                  <p className="font-mono text-base font-black text-slate-950 dark:text-white tabular-nums">
                    {val.toFixed(1)} / 5
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-extrabold uppercase text-slate-400">
                Debrief Summary
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeSession.debrief.executiveSummary}
              </p>
            </div>

            {activeSession.transcript.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-extrabold uppercase text-slate-400">
                  Transcript &amp; Notes ({activeSession.transcript.length})
                </h3>
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {activeSession.transcript.map((turn) => (
                    <div
                      key={turn.id}
                      className={`p-4 rounded-xl border ${
                        turn.role === "candidate"
                          ? "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <p className="text-xs font-extrabold text-slate-500 dark:text-slate-400 mb-1.5">
                        {turn.role === "candidate"
                          ? "You (Candidate)"
                          : turn.isHint
                            ? "Coach Hint"
                            : "Principal Interviewer"}
                      </p>
                      <RichMessage content={turn.content} />
                      {turn.code && turn.code.trim() && (
                        <CodeBlock
                          language={turn.codeLanguage || "code"}
                          code={turn.code}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
