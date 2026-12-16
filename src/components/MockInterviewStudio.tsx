import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  CornerDownLeft,
  Flag,
  Lightbulb,
  Loader2,
  Mic,
  MicOff,
  Play,
  RefreshCw,
} from "lucide-react";
import {
  LEVEL_META,
  TRACKS,
  TRACK_MAP,
  getQuestionsByTrack,
  getQuestionsByTrackAndLevel,
} from "../data/curriculum";
import type {
  ChatTurn,
  CompletedSession,
  DebriefReport,
  DifficultyLevel,
  InterviewQuestion,
  ScratchpadLanguage,
  SessionLaunchConfig,
  TrackId,
  TurnFeedback,
} from "../types/interview";
import {
  requestInterviewDebrief,
  requestInterviewFeedback,
  requestInterviewHint,
  requestInterviewStream,
  requestStartInterview,
} from "../services/aiClient";
import { RichMessage } from "../utils/markdown";
import { formatDuration } from "../utils/storage";

interface MockInterviewStudioProps {
  pendingLaunch: SessionLaunchConfig | null;
  onLaunchConsumed: () => void;
  onSessionActiveChange: (active: boolean) => void;
  onSessionCompleted: (session: CompletedSession) => void;
  onViewHistory: () => void;
  onReviewLessons: (track: TrackId, level: DifficultyLevel) => void;
}

const LANGUAGE_LABELS: Record<ScratchpadLanguage, string> = {
  java: "Java",
  pseudocode: "Pseudocode",
  sql: "SQL",
  yaml: "YAML / K8s / Docker",
  terraform: "Terraform / HCL",
  architecture: "Architecture Notes",
};

interface BrowserSpeechRecognitionEvent {
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor():
  | (new () => BrowserSpeechRecognition)
  | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function VerdictIndicator({ verdict }: { verdict: string }) {
  const lower = verdict.toLowerCase();
  if (lower.includes("strong")) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>{verdict}</span>
      </span>
    );
  }
  if (lower.includes("needs") || lower.includes("gap")) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>{verdict}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
      <AlertCircle className="w-4 h-4 shrink-0" />
      <span>{verdict}</span>
    </span>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  const clamped = Math.max(0, Math.min(5, value));
  const pct = (clamped / 5) * 100;
  const barColor =
    clamped >= 4
      ? "bg-emerald-600"
      : clamped >= 3
        ? "bg-[#0284C7]"
        : "bg-amber-600";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-600">{label}</span>
        <span className="font-mono font-semibold text-slate-900 tabular-nums">
          {clamped.toFixed(1)} / 5.0
        </span>
      </div>
      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-200 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function MockInterviewStudio({
  pendingLaunch,
  onLaunchConsumed,
  onSessionActiveChange,
  onSessionCompleted,
  onViewHistory,
  onReviewLessons,
}: MockInterviewStudioProps) {
  // Setup state when no session is running
  const [setupTrack, setSetupTrack] = useState<TrackId>("java-spring");
  const [setupLevel, setSetupLevel] = useState<DifficultyLevel>("intermediate");
  const [setupCustomTopic, setSetupCustomTopic] = useState("");
  const [setupQuestionId, setSetupQuestionId] = useState<string>("auto");

  // Active session state
  const [sessionActive, setSessionActive] = useState(false);
  const [activeTrack, setActiveTrack] = useState<TrackId>("java-spring");
  const [activeLevel, setActiveLevel] = useState<DifficultyLevel>("intermediate");
  const [questionTitle, setQuestionTitle] = useState("");
  const [subtopic, setSubtopic] = useState("");
  const [questionPrompt, setQuestionPrompt] = useState("");
  const [expectedConcepts, setExpectedConcepts] = useState<string[]>([]);
  const [coveredConcepts, setCoveredConcepts] = useState<string[]>([]);
  const [transcript, setTranscript] = useState<ChatTurn[]>([]);
  const [turnFeedbacks, setTurnFeedbacks] = useState<TurnFeedback[]>([]);
  const [selectedFeedbackIdx, setSelectedFeedbackIdx] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Composer state
  const [answerText, setAnswerText] = useState("");
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [scratchpadCode, setScratchpadCode] = useState("");
  const [scratchpadLang, setScratchpadLang] =
    useState<ScratchpadLanguage>("java");
  const [isListening, setIsListening] = useState(false);

  // Loading & error states
  const [isStarting, setIsStarting] = useState(false);
  const [isStreamingReply, setIsStreamingReply] = useState(false);
  const [isEvaluatingFeedback, setIsEvaluatingFeedback] = useState(false);
  const [isLoadingHint, setIsLoadingHint] = useState(false);
  const [isGeneratingDebrief, setIsGeneratingDebrief] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [debriefReport, setDebriefReport] = useState<DebriefReport | null>(null);

  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const speechSupported = Boolean(getSpeechRecognitionCtor());

  // Timer
  useEffect(() => {
    if (!sessionActive || debriefReport) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sessionActive, debriefReport]);

  useEffect(() => {
    onSessionActiveChange(sessionActive && !debriefReport);
  }, [sessionActive, debriefReport, onSessionActiveChange]);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [transcript, isStreamingReply]);

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const startSession = useCallback(async (config: SessionLaunchConfig) => {
    setErrorMessage(null);
    setDebriefReport(null);
    setIsStarting(true);
    setSessionActive(true);
    setActiveTrack(config.track);
    setActiveLevel(config.level);
    setTranscript([]);
    setTurnFeedbacks([]);
    setSelectedFeedbackIdx(0);
    setCoveredConcepts([]);
    setElapsedSeconds(0);
    setAnswerText("");

    const defaultLang =
      config.question?.recommendedLanguage ||
      TRACK_MAP[config.track].defaultLanguage;
    setScratchpadLang(defaultLang);
    setScratchpadCode(config.question?.starterTemplate || "");
    setShowScratchpad(Boolean(config.question?.starterTemplate));
    setSubtopic(
      config.question?.subtopic ||
        config.customTopic ||
        TRACK_MAP[config.track].shortName
    );

    try {
      const data = await requestStartInterview({
        track: config.track,
        level: config.level,
        topic: config.customTopic,
        questionTitle: config.question?.title,
        questionPrompt: config.question?.prompt,
        expectedConcepts: config.question?.expectedConcepts || [],
      });

      setQuestionTitle(data.questionTitle || config.question?.title || "Mock Interview");
      setQuestionPrompt(config.question?.prompt || data.openingMessage || "");
      setExpectedConcepts(data.expectedConcepts || []);
      if (
        !config.question?.starterTemplate &&
        data.recommendedLanguage &&
        data.recommendedLanguage in LANGUAGE_LABELS
      ) {
        setScratchpadLang(data.recommendedLanguage as ScratchpadLanguage);
      }

      setTranscript([
        {
          id: makeId("interviewer"),
          role: "interviewer",
          content: data.openingMessage,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Failed to initialize interview session."
      );
      setSessionActive(false);
    } finally {
      setIsStarting(false);
    }
  }, []);

  // Trigger session launch if navigated here with a launch config
  useEffect(() => {
    if (pendingLaunch) {
      void startSession(pendingLaunch);
      onLaunchConsumed();
    }
  }, [pendingLaunch, startSession, onLaunchConsumed]);

  const toggleVoiceInput = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }

    const recognition = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      let chunk = "";
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          chunk += `${event.results[i][0].transcript} `;
        }
      }
      if (chunk.trim()) {
        setAnswerText((prev) =>
          prev.trim() ? `${prev.trim()} ${chunk.trim()}` : chunk.trim()
        );
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const handleSubmitAnswer = async () => {
    const trimmedAnswer = answerText.trim();
    const trimmedCode = showScratchpad ? scratchpadCode.trim() : "";
    if (!trimmedAnswer && !trimmedCode) return;
    if (isStreamingReply || isStarting) return;

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
    }

    setErrorMessage(null);

    const candidateTurn: ChatTurn = {
      id: makeId("candidate"),
      role: "candidate",
      content:
        trimmedAnswer ||
        "Please review my code / architecture notes in the scratchpad.",
      code: trimmedCode || undefined,
      codeLanguage: trimmedCode ? scratchpadLang : undefined,
      timestamp: new Date().toISOString(),
    };

    const updatedTranscript = [...transcript, candidateTurn];
    const candidateTurnNumber = updatedTranscript.filter(
      (t) => t.role === "candidate"
    ).length;

    setTranscript(updatedTranscript);
    setAnswerText("");

    // Run real-time rubric feedback and streaming interviewer reply in parallel!
    setIsEvaluatingFeedback(true);
    setIsStreamingReply(true);

    const feedbackPromise = (async () => {
      try {
        const data = (await requestInterviewFeedback({
          track: activeTrack,
          level: activeLevel,
          questionTitle,
          expectedConcepts,
          previouslyCovered: coveredConcepts,
          transcript: updatedTranscript.filter((t) => !t.isHint),
        })) as Record<string, any>;
        const evaluated: TurnFeedback = {
          turnId: candidateTurn.id,
          turnNumber: candidateTurnNumber,
          verdict: data.verdict || "Developing",
          scores: {
            accuracy: Number(data.scores?.accuracy ?? 3),
            depth: Number(data.scores?.depth ?? 3),
            clarity: Number(data.scores?.clarity ?? 3),
            edgeCases: Number(data.scores?.edgeCases ?? 3),
          },
          summary: data.summary || "",
          strengths: Array.isArray(data.strengths) ? data.strengths : [],
          gaps: Array.isArray(data.gaps) ? data.gaps : [],
          seniorUpgrade: data.seniorUpgrade || "",
          coveredConcepts: Array.isArray(data.coveredConcepts)
            ? data.coveredConcepts
            : [],
          nextFocusTip: data.nextFocusTip || "",
        };

        setTurnFeedbacks((prev) => {
          const next = [...prev, evaluated];
          setSelectedFeedbackIdx(next.length - 1);
          return next;
        });

        if (evaluated.coveredConcepts.length > 0) {
          setCoveredConcepts((prev) =>
            Array.from(new Set([...prev, ...evaluated.coveredConcepts]))
          );
        }
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Real-time feedback could not be generated."
        );
      } finally {
        setIsEvaluatingFeedback(false);
      }
    })();

    const streamPromise = (async () => {
      const replyId = makeId("interviewer");
      setTranscript((prev) => [
        ...prev,
        {
          id: replyId,
          role: "interviewer",
          content: "",
          timestamp: new Date().toISOString(),
        },
      ]);

      try {
        let accumulated = "";
        await requestInterviewStream(
          {
            track: activeTrack,
            level: activeLevel,
            questionTitle,
            questionPrompt,
            expectedConcepts,
            transcript: updatedTranscript.filter((t) => !t.isHint),
          },
          (chunk) => {
            accumulated += chunk;
            const snapshot = accumulated;
            setTranscript((prev) =>
              prev.map((t) =>
                t.id === replyId ? { ...t, content: snapshot } : t
              )
            );
          }
        );
      } catch (err) {
        setTranscript((prev) => prev.filter((t) => t.id !== replyId));
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Interviewer response stream interrupted."
        );
      } finally {
        setIsStreamingReply(false);
      }
    })();

    await Promise.allSettled([feedbackPromise, streamPromise]);
  };

  const handleRequestHint = async () => {
    if (isLoadingHint || isStreamingReply || isStarting) return;
    setIsLoadingHint(true);
    setErrorMessage(null);
    try {
      const data = await requestInterviewHint({
        track: activeTrack,
        level: activeLevel,
        questionTitle,
        expectedConcepts,
        coveredConcepts,
        transcript: transcript.filter((t) => !t.isHint),
      });
      if (data.hint) {
        setTranscript((prev) => [
          ...prev,
          {
            id: makeId("hint"),
            role: "interviewer",
            content: data.hint,
            timestamp: new Date().toISOString(),
            isHint: true,
          },
        ]);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to request hint."
      );
    } finally {
      setIsLoadingHint(false);
    }
  };

  const handleEndAndDebrief = async () => {
    const candidateTurns = transcript.filter((t) => t.role === "candidate");
    if (candidateTurns.length === 0) {
      setSessionActive(false);
      return;
    }
    setIsGeneratingDebrief(true);
    setErrorMessage(null);

    try {
      const data = (await requestInterviewDebrief({
        track: activeTrack,
        level: activeLevel,
        questionTitle,
        transcript: transcript.filter((t) => !t.isHint),
        turnFeedbacks,
        durationSeconds: elapsedSeconds,
      })) as Record<string, any>;

      const report: DebriefReport = {
        calibration: data.calibration || "Developing",
        overallScore: Number(data.overallScore ?? 3),
        dimensionAverages: {
          accuracy: Number(data.dimensionAverages?.accuracy ?? 3),
          depth: Number(data.dimensionAverages?.depth ?? 3),
          clarity: Number(data.dimensionAverages?.clarity ?? 3),
          edgeCases: Number(data.dimensionAverages?.edgeCases ?? 3),
        },
        executiveSummary: data.executiveSummary || "",
        topStrengths: Array.isArray(data.topStrengths) ? data.topStrengths : [],
        studyPlan: Array.isArray(data.studyPlan) ? data.studyPlan : [],
      };

      setDebriefReport(report);

      const completedRecord: CompletedSession = {
        id: makeId("session"),
        track: activeTrack,
        level: activeLevel,
        questionTitle,
        subtopic,
        completedAt: new Date().toISOString(),
        durationSeconds: elapsedSeconds,
        candidateTurns: candidateTurns.length,
        coveredConcepts,
        expectedConcepts,
        transcript,
        turnFeedbacks,
        debrief: report,
      };
      onSessionCompleted(completedRecord);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to generate final debrief."
      );
    } finally {
      setIsGeneratingDebrief(false);
    }
  };

  const handleNextQuestionSameTrack = () => {
    const pool = getQuestionsByTrackAndLevel(activeTrack, activeLevel);
    const fallback = getQuestionsByTrack(activeTrack);
    const candidates = (pool.length > 0 ? pool : fallback).filter(
      (q) => q.title !== questionTitle
    );
    const nextQ =
      candidates.length > 0
        ? candidates[Math.floor(Math.random() * candidates.length)]
        : undefined;
    void startSession({
      track: activeTrack,
      level: activeLevel,
      question: nextQ,
    });
  };

  // ======================== SETUP STATE ========================
  if (!sessionActive) {
    const matchingQuestions = getQuestionsByTrackAndLevel(setupTrack, setupLevel);
    const allTrackQuestions = getQuestionsByTrack(setupTrack);
    const selectableQuestions =
      matchingQuestions.length > 0 ? matchingQuestions : allTrackQuestions;

    const handleLaunchFromSetup = () => {
      if (setupCustomTopic.trim()) {
        void startSession({
          track: setupTrack,
          level: setupLevel,
          customTopic: setupCustomTopic.trim(),
        });
        return;
      }

      const chosen: InterviewQuestion | undefined =
        setupQuestionId === "auto"
          ? selectableQuestions[
              Math.floor(Math.random() * selectableQuestions.length)
            ]
          : selectableQuestions.find((q) => q.id === setupQuestionId);

      void startSession({
        track: setupTrack,
        level: setupLevel,
        question: chosen,
      });
    };

    return (
      <main className="max-w-[1000px] mx-auto px-6 py-10 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            Mock Interview Studio · Configure Session
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Configure Your Mock Interview
          </h1>
          <p className="text-sm text-slate-600">
            Select your track, calibration level, and scenario. You will receive
            live follow-up probing and real-time rubric scoring after every
            response.
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-600">
              Interview Track
            </label>
            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg">
              {TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => {
                    setSetupTrack(track.id);
                    setSetupQuestionId("auto");
                  }}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    setupTrack === track.id
                      ? "bg-white text-slate-950 shadow-xs"
                      : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {track.name}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              {TRACK_MAP[setupTrack].tagline}
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-600">
              Difficulty &amp; Role Calibration
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(["basic", "intermediate", "advanced"] as DifficultyLevel[]).map(
                (lvl) => {
                  const active = setupLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setSetupLevel(lvl);
                        setSetupQuestionId("auto");
                      }}
                      className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? "border-[#0284C7] bg-sky-50/50"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <p className="font-display text-sm font-semibold text-slate-950">
                        {LEVEL_META[lvl].label}
                      </p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {LEVEL_META[lvl].cadence}
                      </p>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
            <div className="space-y-2">
              <label
                htmlFor="scenario-select"
                className="block text-xs font-semibold text-slate-600"
              >
                Scenario Selection
              </label>
              <select
                id="scenario-select"
                value={setupQuestionId}
                onChange={(e) => setSetupQuestionId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:border-[#0284C7] focus:outline-none"
              >
                <option value="auto">
                  Auto-select curated {LEVEL_META[setupLevel].shortLabel} scenario
                </option>
                {selectableQuestions.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.subtopic}: {q.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="studio-custom-topic"
                className="block text-xs font-semibold text-slate-600"
              >
                Or Enter a Custom Topic (Optional)
              </label>
              <input
                id="studio-custom-topic"
                type="text"
                value={setupCustomTopic}
                onChange={(e) => setSetupCustomTopic(e.target.value)}
                placeholder="e.g. Spring WebFlux backpressure, AWS Transit Gateway"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onReviewLessons(setupTrack, setupLevel)}
              className="text-sm font-medium text-[#0369A1] hover:text-[#075985] transition-colors whitespace-nowrap cursor-pointer"
            >
              Review {TRACK_MAP[setupTrack].shortName} lessons first
            </button>
            <button
              type="button"
              onClick={handleLaunchFromSetup}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Begin Mock Interview</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ======================== FINAL DEBRIEF VIEW ========================
  if (debriefReport) {
    return (
      <main className="max-w-[1100px] mx-auto px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-500">
              Completed Mock Debrief · {TRACK_MAP[activeTrack].name} ·{" "}
              {LEVEL_META[activeLevel].label} ·{" "}
              <span className="font-mono tabular-nums">
                {formatDuration(elapsedSeconds)}
              </span>
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">
              {questionTitle}
            </h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onViewHistory}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              View History
            </button>
            <button
              type="button"
              onClick={() => {
                setDebriefReport(null);
                setSessionActive(false);
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              Start Another Session
            </button>
          </div>
        </div>

        {/* Calibration & Dimension Scores */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500">
                Practice Hiring Calibration
              </p>
              <p className="font-display text-2xl font-bold text-slate-950">
                {debriefReport.calibration}
              </p>
              <p className="font-mono text-3xl font-semibold text-[#0369A1] tabular-nums">
                {debriefReport.overallScore.toFixed(1)}{" "}
                <span className="text-base font-normal text-slate-400">
                  / 5.0
                </span>
              </p>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed pt-4 border-t border-slate-100">
              {debriefReport.executiveSummary}
            </p>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h2 className="font-display text-base font-semibold text-slate-950">
              Rubric Dimension Breakdown
            </h2>
            <div className="space-y-4">
              <ScoreBar
                label="Technical Accuracy"
                value={debriefReport.dimensionAverages.accuracy}
              />
              <ScoreBar
                label="Internals Depth & Trade-offs"
                value={debriefReport.dimensionAverages.depth}
              />
              <ScoreBar
                label="Clarity & Communication Structure"
                value={debriefReport.dimensionAverages.clarity}
              />
              <ScoreBar
                label="Production Readiness & Edge Cases"
                value={debriefReport.dimensionAverages.edgeCases}
              />
            </div>
            <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
              Target concepts addressed:{" "}
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {coveredConcepts.length} / {expectedConcepts.length}
              </span>{" "}
              · Saved automatically to Session History
            </p>
          </div>
        </section>

        {/* Strengths & Study Plan */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-950">
              Demonstrated Strengths
            </h2>
            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-4 marker:text-emerald-600">
              {debriefReport.topStrengths.map((s, idx) => (
                <li key={idx} className="leading-relaxed">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-950">
              Prioritized Study Plan
            </h2>
            <div className="divide-y divide-slate-100">
              {debriefReport.studyPlan.map((item, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-slate-950">
                      {item.topic}
                    </span>
                    <span className="text-xs font-medium text-slate-500 shrink-0">
                      {item.priority} Priority
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.action}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    );
  }

  // ======================== ACTIVE TWO-ZONE STUDIO ========================
  const activeFeedback =
    turnFeedbacks[selectedFeedbackIdx] ||
    turnFeedbacks[turnFeedbacks.length - 1] ||
    null;
  const candidateTurnCount = transcript.filter(
    (t) => t.role === "candidate"
  ).length;

  return (
    <main className="max-w-[1360px] mx-auto px-6 py-6 space-y-5">
      {/* Contextual Session Header */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-[#0369A1]">
              {TRACK_MAP[activeTrack].name}
            </span>
            <span aria-hidden="true">·</span>
            <span>{LEVEL_META[activeLevel].shortLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-700">
              {formatDuration(elapsedSeconds)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {candidateTurnCount} {candidateTurnCount === 1 ? "turn" : "turns"}
            </span>
          </div>
          <h1 className="font-display text-base sm:text-lg font-bold text-slate-950 truncate">
            {isStarting ? "Preparing interview scenario..." : questionTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {activeTrack === "system-design" && (
            <button
              type="button"
              onClick={() => setShowCheatSheet((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                showCheatSheet
                  ? "text-[#0369A1] bg-sky-50 border-sky-200"
                  : "text-slate-700 bg-white border-slate-300 hover:border-slate-400"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{showCheatSheet ? "Hide Cheat Sheet" : "Cheat Sheet"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNextQuestionSameTrack}
            disabled={isStarting || isStreamingReply || isGeneratingDebrief}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Switch Question</span>
          </button>
          <button
            type="button"
            onClick={handleEndAndDebrief}
            disabled={isStarting || isStreamingReply || isGeneratingDebrief}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            {isGeneratingDebrief ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Flag className="w-3.5 h-3.5" />
            )}
            <span>
              {candidateTurnCount > 0 ? "End & Debrief" : "Exit Session"}
            </span>
          </button>
        </div>
      </div>

      {/* Collapsible System Design Reference Cheat Sheet */}
      {activeTrack === "system-design" && showCheatSheet && (
        <section className="bg-white border border-sky-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-slate-900">
              4-Phase Interview Flow
            </h2>
            <ol className="space-y-1 text-slate-600 list-decimal pl-4">
              <li>Scope, SLAs &amp; QPS/Storage Math (5m)</li>
              <li>High-Level API &amp; Core Data Flow (10m)</li>
              <li>Deep-Dive Bottlenecks &amp; Trade-Offs (15m)</li>
              <li>Failure Modes, Resilience &amp; Metrics (5m)</li>
            </ol>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-slate-900">
              Latency Numbers to Know
            </h2>
            <ul className="space-y-1 font-mono text-[11px] text-slate-600">
              <li>L1 / RAM: ~1 ns / ~100 ns</li>
              <li>NVMe SSD read: ~100 µs</li>
              <li>Same-AZ Redis / RPC: ~0.5–2 ms</li>
              <li>Cross-region RTT: ~100–150 ms</li>
            </ul>
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-slate-900">
              QPS &amp; Availability Shortcuts
            </h2>
            <ul className="space-y-1 font-mono text-[11px] text-slate-600">
              <li>1M req/day ≈ 12 QPS (Peak ~3–5x)</li>
              <li>100M req/day ≈ 1,150 QPS</li>
              <li>99.9% (3 nines) = 8.76 hrs/yr</li>
              <li>99.99% (4 nines) = 52.6 min/yr</li>
            </ul>
          </div>
        </section>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-center justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-xs font-medium text-red-700 hover:text-red-900 whitespace-nowrap cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Two-Zone Sandbox Layout: Left Interview Stage (~60%), Right Live Feedback Deck (~40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT ZONE: Interactive Interview Stage */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden min-h-[640px]">
          {/* Conversation Transcript */}
          <div className="flex-1 p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[540px]">
            {isStarting ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 w-36 bg-slate-200 rounded" />
                <div className="h-4 w-full bg-slate-100 rounded" />
                <div className="h-4 w-5/6 bg-slate-100 rounded" />
                <div className="h-4 w-2/3 bg-slate-100 rounded" />
              </div>
            ) : (
              transcript.map((turn) => {
                const isCandidate = turn.role === "candidate";
                return (
                  <div
                    key={turn.id}
                    className={`rounded-xl p-4 sm:p-5 border ${
                      turn.isHint
                        ? "bg-amber-50/60 border-amber-200/80"
                        : isCandidate
                          ? "bg-slate-50 border-slate-200 ml-4 sm:ml-8"
                          : "bg-white border-slate-200 mr-2 sm:mr-6"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">
                        {isCandidate
                          ? "You (Candidate)"
                          : turn.isHint
                            ? "Coaching Hint"
                            : "Principal Interviewer"}
                      </span>
                      <span className="font-mono tabular-nums">
                        {new Date(turn.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    {turn.content ? (
                      <RichMessage content={turn.content} />
                    ) : (
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" />
                        <span>Interviewer is responding...</span>
                      </div>
                    )}

                    {turn.code && turn.code.trim() && (
                      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
                        <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-xs font-mono text-slate-400">
                          {LANGUAGE_LABELS[turn.codeLanguage || "java"]}
                        </div>
                        <pre className="p-3.5 text-xs font-mono overflow-x-auto leading-relaxed">
                          <code>{turn.code}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={feedEndRef} />
          </div>

          {/* Dual-Mode Answer Composer */}
          <div className="border-t border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3">
            {showScratchpad && (
              <div className="rounded-lg border border-slate-300 bg-slate-950 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800">
                  <span className="text-xs font-mono text-slate-300">
                    Code / Architecture Scratchpad
                  </span>
                  <select
                    aria-label="Scratchpad language"
                    value={scratchpadLang}
                    onChange={(e) =>
                      setScratchpadLang(e.target.value as ScratchpadLanguage)
                    }
                    className="text-xs font-mono bg-slate-800 text-slate-200 border border-slate-700 rounded px-2 py-0.5 focus:outline-none"
                  >
                    {(
                      Object.keys(LANGUAGE_LABELS) as ScratchpadLanguage[]
                    ).map((lang) => (
                      <option key={lang} value={lang}>
                        {LANGUAGE_LABELS[lang]}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  value={scratchpadCode}
                  onChange={(e) => setScratchpadCode(e.target.value)}
                  rows={6}
                  spellCheck={false}
                  placeholder="Write Java code, SQL, Kubernetes YAML, Terraform, or architecture notes here..."
                  className="w-full p-3.5 bg-slate-950 text-slate-100 font-mono text-xs leading-relaxed placeholder:text-slate-500 focus:outline-none resize-y"
                />
              </div>
            )}

            <textarea
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  e.preventDefault();
                  void handleSubmitAnswer();
                }
              }}
              rows={3}
              disabled={isStarting || isStreamingReply}
              placeholder="Explain your reasoning, trade-offs, complexity, or failure handling... (Cmd/Ctrl + Enter to submit)"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none resize-y"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowScratchpad((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    showScratchpad
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-300 hover:border-slate-400"
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{showScratchpad ? "Hide Scratchpad" : "Code Scratchpad"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleRequestHint}
                  disabled={isStarting || isStreamingReply || isLoadingHint}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                >
                  {isLoadingHint ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Lightbulb className="w-3.5 h-3.5" />
                  )}
                  <span>Get Hint</span>
                </button>

                {speechSupported && (
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      isListening
                        ? "bg-red-50 text-red-700 border-red-300"
                        : "bg-white text-slate-700 border-slate-300 hover:border-slate-400"
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-3.5 h-3.5" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                    <span>{isListening ? "Stop Dictation" : "Dictate"}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={
                  isStarting ||
                  isStreamingReply ||
                  (!answerText.trim() && !(showScratchpad && scratchpadCode.trim()))
                }
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                {isStreamingReply ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CornerDownLeft className="w-4 h-4" />
                )}
                <span>Submit Answer</span>
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT ZONE: Real-Time AI Feedback & Concept Rubric Deck */}
        <aside className="lg:col-span-5 space-y-5">
          {/* Live Rubric Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-950">
                  Real-Time AI Feedback
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Calibrated to {LEVEL_META[activeLevel].label} bar
                </p>
              </div>
              {isEvaluatingFeedback && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0369A1]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Scoring turn...</span>
                </span>
              )}
            </div>

            {/* Turn selector when multiple turns evaluated */}
            {turnFeedbacks.length > 1 && (
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
                {turnFeedbacks.map((fb, idx) => (
                  <button
                    key={fb.turnId}
                    type="button"
                    onClick={() => setSelectedFeedbackIdx(idx)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedFeedbackIdx === idx
                        ? "bg-white text-slate-950 shadow-xs"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Turn {fb.turnNumber}
                  </button>
                ))}
              </div>
            )}

            {isEvaluatingFeedback && !activeFeedback ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-5 w-36 bg-slate-200 rounded" />
                <div className="space-y-3">
                  <div className="h-3 w-full bg-slate-100 rounded" />
                  <div className="h-3 w-full bg-slate-100 rounded" />
                  <div className="h-3 w-full bg-slate-100 rounded" />
                  <div className="h-3 w-full bg-slate-100 rounded" />
                </div>
                <div className="h-16 w-full bg-slate-100 rounded" />
              </div>
            ) : !activeFeedback ? (
              <div className="py-4 space-y-3 border-t border-slate-100">
                <p className="text-sm text-slate-600 leading-relaxed">
                  Submit your first response on the left to receive live scoring
                  across four hiring dimensions, missed edge cases, and a
                  senior-level answer upgrade.
                </p>
                <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs text-slate-500">
                  <div>01. Technical Accuracy</div>
                  <div>02. Depth &amp; Trade-offs</div>
                  <div>03. Clarity &amp; Structure</div>
                  <div>04. Edge Cases &amp; Prod</div>
                </div>
              </div>
            ) : (
              <div className="space-y-5 pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between gap-3">
                  <VerdictIndicator verdict={activeFeedback.verdict} />
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    Turn {activeFeedback.turnNumber}
                  </span>
                </div>

                {activeFeedback.summary && (
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {activeFeedback.summary}
                  </p>
                )}

                <div className="space-y-3">
                  <ScoreBar
                    label="Technical Accuracy"
                    value={activeFeedback.scores.accuracy}
                  />
                  <ScoreBar
                    label="Depth & Trade-offs"
                    value={activeFeedback.scores.depth}
                  />
                  <ScoreBar
                    label="Clarity & Structure"
                    value={activeFeedback.scores.clarity}
                  />
                  <ScoreBar
                    label="Production Readiness & Edge Cases"
                    value={activeFeedback.scores.edgeCases}
                  />
                </div>

                {activeFeedback.strengths.length > 0 && (
                  <div className="space-y-1.5 pt-3 border-t border-slate-100">
                    <h3 className="text-xs font-semibold text-slate-900">
                      What Landed Well
                    </h3>
                    <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4 marker:text-emerald-600 leading-relaxed">
                      {activeFeedback.strengths.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeFeedback.gaps.length > 0 && (
                  <div className="space-y-1.5 pt-3 border-t border-slate-100">
                    <h3 className="text-xs font-semibold text-slate-900">
                      Gaps &amp; Missed Trade-offs
                    </h3>
                    <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4 marker:text-amber-600 leading-relaxed">
                      {activeFeedback.gaps.map((g, idx) => (
                        <li key={idx}>{g}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeFeedback.seniorUpgrade && (
                  <div className="space-y-1.5 pt-3 border-t border-slate-100">
                    <h3 className="text-xs font-semibold text-[#0369A1]">
                      Senior-Level Upgrade
                    </h3>
                    <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
                      {activeFeedback.seniorUpgrade}
                    </p>
                  </div>
                )}

                {activeFeedback.nextFocusTip && (
                  <p className="text-xs text-slate-600 pt-2 border-t border-slate-100">
                    <span className="font-semibold text-slate-900">
                      Next turn tip:
                    </span>{" "}
                    {activeFeedback.nextFocusTip}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Target Concept Coverage Checklist */}
          {expectedConcepts.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-slate-950">
                  Target Concept Coverage
                </h2>
                <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                  {coveredConcepts.length} / {expectedConcepts.length}
                </span>
              </div>
              <ul className="space-y-2">
                {expectedConcepts.map((concept) => {
                  const isCovered = coveredConcepts.some(
                    (c) =>
                      c.toLowerCase() === concept.toLowerCase() ||
                      concept.toLowerCase().includes(c.toLowerCase())
                  );
                  return (
                    <li
                      key={concept}
                      className="flex items-start gap-2.5 text-xs leading-snug"
                    >
                      {isCovered ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                      )}
                      <span
                        className={
                          isCovered
                            ? "text-slate-900 font-medium"
                            : "text-slate-600"
                        }
                      >
                        {concept}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
