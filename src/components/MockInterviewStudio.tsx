import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Code2,
  CornerDownLeft,
  Flag,
  History,
  Lightbulb,
  Loader2,
  Mic,
  MicOff,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import {
  FLAGSHIP_TRACKS,
  LEVEL_META,
  SECONDARY_TRACKS,
  TRACK_MAP,
  getQuestionsByTrack,
  getQuestionsByTrackAndLevel,
} from "../data/curriculum";
import { SessionHistory } from "./SessionHistory";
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
  sessions: CompletedSession[];
  onDeleteSession: (sessionId: string) => void;
  onReviewLessons: (track: TrackId, level: DifficultyLevel) => void;
  onOpenAiSettings?: () => void;
}

const LANGUAGE_LABELS: Record<ScratchpadLanguage, string> = {
  java: "Java",
  pseudocode: "Pseudocode",
  sql: "SQL",
  yaml: "YAML / K8s / Docker",
  terraform: "Terraform / HCL",
  architecture: "Architecture Notes",
  python: "Python (AI/Agents)",
  typescript: "TypeScript (Agents/MCP)",
  spec: "RFC / Spec Markdown",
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
  sessions,
  onDeleteSession,
  onReviewLessons,
  onOpenAiSettings,
}: MockInterviewStudioProps) {
  const [studioSubTab, setStudioSubTab] = useState<"studio" | "history">(
    "studio"
  );
  const [setupMode, setSetupMode] = useState<"ai-live" | "self-eval">(
    "ai-live"
  );
  const [activeMode, setActiveMode] = useState<"ai-live" | "self-eval">(
    "ai-live"
  );
  const [selfEvalQuestion, setSelfEvalQuestion] =
    useState<InterviewQuestion | null>(null);
  const [selfCheckedConcepts, setSelfCheckedConcepts] = useState<string[]>([]);
  const [selfRevealed, setSelfRevealed] = useState(false);

  // Setup state when no session is running
  const [setupTrack, setSetupTrack] = useState<TrackId>("java-spring");
  const [setupLevel, setSetupLevel] = useState<DifficultyLevel>("advanced");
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
    setStudioSubTab("studio");
    setErrorMessage(null);
    setDebriefReport(null);
    setActiveTrack(config.track);
    setActiveLevel(config.level);
    setTranscript([]);
    setTurnFeedbacks([]);
    setSelectedFeedbackIdx(0);
    setCoveredConcepts([]);
    setElapsedSeconds(0);
    setAnswerText("");
    setSelfCheckedConcepts([]);
    setSelfRevealed(false);

    const chosenMode = config.preferredMode || "ai-live";
    setActiveMode(chosenMode);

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

    if (chosenMode === "self-eval") {
      const fallbackQ =
        config.question ||
        getQuestionsByTrackAndLevel(config.track, config.level)[0] ||
        getQuestionsByTrack(config.track)[0];
      setSelfEvalQuestion(fallbackQ || null);
      setQuestionTitle(
        fallbackQ?.title || config.customTopic || "Timed Self-Eval Drill"
      );
      setQuestionPrompt(
        fallbackQ?.prompt ||
          `Design and defend a Staff/Principal architecture for: ${config.customTopic || TRACK_MAP[config.track].name}`
      );
      setExpectedConcepts(fallbackQ?.expectedConcepts || []);
      setSessionActive(true);
      setIsStarting(false);
      return;
    }

    setSelfEvalQuestion(config.question || null);
    setIsStarting(true);
    setSessionActive(true);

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

    const handleLaunchFromSetup = (modeOverride?: "ai-live" | "self-eval") => {
      const targetMode = modeOverride || setupMode;
      if (setupCustomTopic.trim()) {
        void startSession({
          track: setupTrack,
          level: setupLevel,
          customTopic: setupCustomTopic.trim(),
          preferredMode: targetMode,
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
        preferredMode: targetMode,
      });
    };

    return (
      <div className="space-y-6">
        {/* Top Studio / Past Sessions Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              Mock Interview Studio
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Practice with a Live Gemini Principal Interviewer or run an
              Offline Timed Self-Eval drill (+80 XP per session).
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setStudioSubTab("studio")}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all cursor-pointer ${
                studioSubTab === "studio"
                  ? "bg-emerald-500 border-emerald-700 text-white btn-3d"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              🎙️ Studio Setup
            </button>
            <button
              type="button"
              onClick={() => setStudioSubTab("history")}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                studioSubTab === "history"
                  ? "bg-indigo-600 border-indigo-800 text-white btn-3d"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              <History className="w-4 h-4" />
              Past Sessions ({sessions.length})
            </button>
          </div>
        </div>

        {studioSubTab === "history" ? (
          <SessionHistory
            sessions={sessions}
            onDeleteSession={onDeleteSession}
            onStartNewSession={() => setStudioSubTab("studio")}
          />
        ) : (
          <div className="space-y-5">
            {errorMessage && (
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-200 dark:border-rose-900 text-sm text-rose-800 dark:text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {onOpenAiSettings && (
                    <button
                      type="button"
                      onClick={onOpenAiSettings}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 text-xs font-extrabold cursor-pointer inline-flex items-center gap-1"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      AI Settings
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleLaunchFromSetup("self-eval")}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Use Offline Self-Eval →
                  </button>
                </div>
              </div>
            )}

            <div className="card-surface p-5 sm:p-7 space-y-6">
              {/* Interview Mode Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  1. Interview Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSetupMode("ai-live")}
                    className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      setupMode === "ai-live"
                        ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40"
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-400 bg-white dark:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-emerald-500" />
                        Live Gemini AI Interviewer
                      </span>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        STREAMING
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Real-time Principal follow-up probing, voice dictation,
                      4-dimension live rubric, and AI debrief (uses Gemini API /
                      BYOK).
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSetupMode("self-eval")}
                    className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      setupMode === "self-eval"
                        ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40"
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-400 bg-white dark:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                        <ClipboardCheck className="w-4 h-4 text-indigo-500" />
                        Offline Timed Self-Eval
                      </span>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                        NO API KEY
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Structured timer + code/RFC scratchpad + interactive
                      rubric checklist + Senior vs. Staff/Principal answer
                      reveal.
                    </p>
                  </button>
                </div>
              </div>

              {/* Track Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  2. Interview Track
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {FLAGSHIP_TRACKS.map((track) => (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => {
                        setSetupTrack(track.id);
                        setSetupQuestionId("auto");
                      }}
                      className={`px-3.5 py-2 text-xs font-extrabold rounded-xl border-2 transition-all cursor-pointer ${
                        setupTrack === track.id
                          ? "bg-emerald-500 border-emerald-700 text-white btn-3d"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-400"
                      }`}
                    >
                      {track.emoji} {track.name}
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-400 px-1">
                    | More:
                  </span>
                  {SECONDARY_TRACKS.map((track) => (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => {
                        setSetupTrack(track.id);
                        setSetupQuestionId("auto");
                      }}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border-2 transition-all cursor-pointer ${
                        setupTrack === track.id
                          ? "bg-slate-900 dark:bg-sky-500 border-slate-900 dark:border-sky-500 text-white dark:text-slate-950"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-400"
                      }`}
                    >
                      {track.emoji} {track.shortName}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {TRACK_MAP[setupTrack].tagline}
                </p>
              </div>

              {/* Difficulty Calibration */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  3. Role Calibration
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(
                    ["basic", "intermediate", "advanced"] as DifficultyLevel[]
                  ).map((lvl) => {
                    const active = setupLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          setSetupLevel(lvl);
                          setSetupQuestionId("auto");
                        }}
                        className={`text-left p-4 rounded-xl border-2 transition-colors cursor-pointer ${
                          active
                            ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40"
                            : "border-slate-200 dark:border-slate-800 hover:border-slate-400 bg-white dark:bg-slate-900"
                        }`}
                      >
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {LEVEL_META[lvl].label}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          {LEVEL_META[lvl].cadence}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scenario & Custom Topic */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1.5">
                  <label
                    htmlFor="scenario-select"
                    className="block text-xs font-extrabold text-slate-600 dark:text-slate-300"
                  >
                    Scenario Selection
                  </label>
                  <select
                    id="scenario-select"
                    value={setupQuestionId}
                    onChange={(e) => setSetupQuestionId(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="auto">
                      Auto-select curated {LEVEL_META[setupLevel].shortLabel}{" "}
                      scenario
                    </option>
                    {selectableQuestions.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.isRfcDefense ? "[RFC] " : ""}
                        {q.subtopic}: {q.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="studio-custom-topic"
                    className="block text-xs font-extrabold text-slate-600 dark:text-slate-300"
                  >
                    Or Custom Topic / RFC Prompt (Optional)
                  </label>
                  <input
                    id="studio-custom-topic"
                    type="text"
                    value={setupCustomTopic}
                    onChange={(e) => setSetupCustomTopic(e.target.value)}
                    placeholder="e.g. Multi-agent MCP gateway, Spring Modulith migration"
                    className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-950 border-2 border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onReviewLessons(setupTrack, setupLevel)}
                  className="text-xs sm:text-sm font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Review {TRACK_MAP[setupTrack].shortName} lessons first →
                </button>
                <button
                  type="button"
                  onClick={() => handleLaunchFromSetup()}
                  className="btn-3d inline-flex items-center gap-2 px-6 py-3 text-sm font-extrabold text-white bg-emerald-500 border-emerald-700 hover:bg-emerald-400 rounded-xl cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {setupMode === "self-eval"
                      ? "Begin Timed Self-Eval"
                      : "Begin Live AI Mock Interview"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ======================== OFFLINE TIMED SELF-EVAL RUNNER ========================
  if (sessionActive && activeMode === "self-eval" && !debriefReport) {
    const toggleConcept = (concept: string) => {
      setSelfCheckedConcepts((prev) =>
        prev.includes(concept)
          ? prev.filter((c) => c !== concept)
          : [...prev, concept]
      );
    };

    const handleCompleteSelfEval = () => {
      const total = Math.max(1, expectedConcepts.length);
      const ratio = selfCheckedConcepts.length / total;
      const score = Number(Math.max(2.0, Math.min(5.0, 2.0 + ratio * 3.0)).toFixed(1));
      const calibration =
        score >= 4.4
          ? "Strong Staff / Principal Signal"
          : score >= 3.5
            ? "Strong Senior Signal"
            : "Developing — Review Staff Upgrade";

      const debrief: DebriefReport = {
        calibration,
        overallScore: score,
        dimensionAverages: {
          accuracy: score,
          depth: score,
          clarity: Math.min(5, Number((score + 0.2).toFixed(1))),
          edgeCases: Math.max(2, Number((score - 0.1).toFixed(1))),
        },
        executiveSummary: `Completed Offline Timed Self-Eval covering ${selfCheckedConcepts.length} of ${expectedConcepts.length} Staff+ rubric checkpoints in ${formatDuration(elapsedSeconds)}.`,
        topStrengths:
          selfCheckedConcepts.length > 0
            ? selfCheckedConcepts
            : ["Completed timed architecture walkthrough"],
        studyPlan: expectedConcepts
          .filter((c) => !selfCheckedConcepts.includes(c))
          .slice(0, 3)
          .map((missing) => ({
            topic: missing,
            priority: "High",
            action: "Review the Staff/Principal upgrade notes and add this question to your SRS deck.",
          })),
      };

      const sessionRecord: CompletedSession = {
        id: makeId("selfeval"),
        track: activeTrack,
        level: activeLevel,
        questionTitle,
        subtopic,
        completedAt: new Date().toISOString(),
        durationSeconds: elapsedSeconds,
        candidateTurns: 1,
        coveredConcepts: selfCheckedConcepts,
        expectedConcepts,
        transcript: [
          {
            id: makeId("prompt"),
            role: "interviewer",
            content: questionPrompt,
            timestamp: new Date().toISOString(),
          },
          {
            id: makeId("notes"),
            role: "candidate",
            content:
              answerText.trim() || "(Spoken aloud / whiteboard practice)",
            code: scratchpadCode.trim() || undefined,
            codeLanguage: scratchpadLang,
            timestamp: new Date().toISOString(),
          },
        ],
        turnFeedbacks: [],
        debrief,
        mode: "self-eval",
      };

      setCoveredConcepts(selfCheckedConcepts);
      setDebriefReport(debrief);
      onSessionCompleted(sessionRecord);
    };

    return (
      <div className="space-y-5">
        <div className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
              Offline Timed Self-Eval • {TRACK_MAP[activeTrack].name} •{" "}
              {LEVEL_META[activeLevel].shortLabel}
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              {questionTitle}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-sm font-black tabular-nums text-slate-900 dark:text-white">
              ⏱ {formatDuration(elapsedSeconds)}
            </span>
            <button
              type="button"
              onClick={() => setSessionActive(false)}
              className="px-3 py-1.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 text-xs font-extrabold text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Prompt + Candidate Answer + Scratchpad */}
          <div className="lg:col-span-7 space-y-4">
            <div className="card-surface p-5 space-y-2">
              <h3 className="text-xs font-extrabold uppercase text-slate-400">
                Interview Prompt
              </h3>
              <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                {questionPrompt}
              </p>
            </div>

            <div className="card-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold uppercase text-slate-400">
                  Your Structured Walkthrough / Spoken Outline
                </label>
                {speechSupported && (
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer ${
                      isListening
                        ? "bg-rose-500 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-3.5 h-3.5" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                    {isListening ? "Stop Mic" : "Dictate"}
                  </button>
                )}
              </div>
              <textarea
                rows={5}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Outline your requirements, trade-offs, failure modes, and migration plan..."
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none"
              />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase text-slate-400 flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5" />
                    Code / Architecture / RFC Scratchpad
                  </span>
                  <select
                    value={scratchpadLang}
                    onChange={(e) =>
                      setScratchpadLang(e.target.value as ScratchpadLanguage)
                    }
                    className="text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-slate-700 dark:text-slate-200"
                  >
                    {Object.entries(LANGUAGE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={8}
                  value={scratchpadCode}
                  onChange={(e) => setScratchpadCode(e.target.value)}
                  placeholder="Write code, SQL, capacity math, or RFC outline here..."
                  className="w-full rounded-xl border-2 border-slate-800 bg-slate-950 text-emerald-300 p-3.5 text-xs font-mono leading-relaxed focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Right: Interactive Rubric Self-Check & Model Answer Reveal */}
          <div className="lg:col-span-5 space-y-4">
            <div className="card-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase text-slate-400">
                  Self-Grade Rubric Checkpoints
                </h3>
                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {selfCheckedConcepts.length}/{expectedConcepts.length}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Check off each Staff+ signal you clearly explained in your
                walkthrough:
              </p>
              <div className="space-y-2">
                {expectedConcepts.map((c) => {
                  const checked = selfCheckedConcepts.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleConcept(c)}
                      className={`w-full text-left p-3 rounded-xl border-2 text-xs font-bold flex items-start gap-2.5 transition cursor-pointer ${
                        checked
                          ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-400"
                      }`}
                    >
                      {checked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                      )}
                      <span>{c}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setSelfRevealed((v) => !v)}
                className="w-full py-2.5 rounded-xl border-2 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 font-extrabold text-xs hover:bg-indigo-50 dark:hover:bg-indigo-950/40 cursor-pointer"
              >
                {selfRevealed
                  ? "Hide Reference Answers"
                  : "Reveal Senior vs. Staff/Principal Answer & Probes"}
              </button>

              {selfRevealed && selfEvalQuestion && (
                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800 animate-pop text-xs leading-relaxed">
                  {selfEvalQuestion.seniorAnswer && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                      <strong className="block text-slate-900 dark:text-white mb-1">
                        Senior (L5) Baseline:
                      </strong>
                      <RichMessage content={selfEvalQuestion.seniorAnswer} />
                    </div>
                  )}
                  {selfEvalQuestion.staffUpgrade && (
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                      <strong className="block text-emerald-700 dark:text-emerald-300 mb-1">
                        ⭐ Staff/Principal Upgrade:
                      </strong>
                      <RichMessage content={selfEvalQuestion.staffUpgrade} />
                    </div>
                  )}
                  {selfEvalQuestion.followUpProbes &&
                    selfEvalQuestion.followUpProbes.length > 0 && (
                      <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100">
                        <strong className="block text-indigo-700 dark:text-indigo-300 mb-1">
                          Follow-Up Probes to Practice:
                        </strong>
                        <ul className="list-disc pl-4 space-y-1">
                          {selfEvalQuestion.followUpProbes.map((p, idx) => (
                            <li key={idx}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              )}

              <button
                type="button"
                onClick={handleCompleteSelfEval}
                className="btn-3d w-full py-3 rounded-xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-sm cursor-pointer"
              >
                Finish &amp; Save Self-Eval (+80 XP)
              </button>
            </div>
          </div>
        </div>
      </div>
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
              onClick={() => {
                setDebriefReport(null);
                setSessionActive(false);
                setStudioSubTab("history");
              }}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              View Past Sessions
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
