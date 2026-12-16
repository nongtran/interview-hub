import { useCallback, useState } from "react";
import { ApiSettingsModal } from "./components/ApiSettingsModal";
import { Header } from "./components/Header";
import { LessonsView } from "./components/LessonsView";
import { MockInterviewStudio } from "./components/MockInterviewStudio";
import { QuestionBank } from "./components/QuestionBank";
import { SessionHistory } from "./components/SessionHistory";
import { TracksOverview } from "./components/TracksOverview";
import type {
  CompletedSession,
  DifficultyLevel,
  NavTab,
  SessionLaunchConfig,
  TrackId,
} from "./types/interview";
import {
  getActiveAiMode,
  type AiConnectionMode,
} from "./services/aiClient";
import {
  deleteSession,
  loadCompletedLessons,
  loadSessions,
  markLessonCompleted,
  saveSession,
  toggleLessonCompleted,
} from "./utils/storage";

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("tracks");
  const [lessonTrack, setLessonTrack] = useState<TrackId>("java-spring");
  const [lessonLevel, setLessonLevel] = useState<DifficultyLevel | "all">("all");
  const [questionBankTrack, setQuestionBankTrack] = useState<TrackId | "all">(
    "all"
  );
  const [pendingLaunch, setPendingLaunch] =
    useState<SessionLaunchConfig | null>(null);
  const [hasActiveSession, setHasActiveSession] = useState(false);
  const [sessions, setSessions] = useState<CompletedSession[]>(() =>
    loadSessions()
  );
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() =>
    loadCompletedLessons()
  );
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [aiMode, setAiMode] = useState<AiConnectionMode>(() =>
    getActiveAiMode()
  );

  const handleLaunchSession = useCallback((config: SessionLaunchConfig) => {
    setPendingLaunch(config);
    setActiveTab("interview");
  }, []);

  const handleOpenLessons = useCallback(
    (track: TrackId, level: DifficultyLevel | "all" = "all") => {
      setLessonTrack(track);
      setLessonLevel(level);
      setActiveTab("lessons");
    },
    []
  );

  const handleBrowseTrackQuestions = useCallback((track: TrackId) => {
    setQuestionBankTrack(track);
    setActiveTab("questions");
  }, []);

  const handleSessionCompleted = useCallback((session: CompletedSession) => {
    setSessions(saveSession(session));
  }, []);

  const handleDeleteSession = useCallback((sessionId: string) => {
    setSessions(deleteSession(sessionId));
  }, []);

  const handleToggleLessonCompleted = useCallback((lessonId: string) => {
    setCompletedLessonIds(toggleLessonCompleted(lessonId));
  }, []);

  const handleMarkLessonCompleted = useCallback((lessonId: string) => {
    setCompletedLessonIds(markLessonCompleted(lessonId));
  }, []);

  const handleQuickStart = useCallback(() => {
    setActiveTab("interview");
  }, []);

  const handleLaunchConsumed = useCallback(() => {
    setPendingLaunch(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        activeTab={activeTab}
        onNavigate={setActiveTab}
        onQuickStart={handleQuickStart}
        hasActiveSession={hasActiveSession}
        aiMode={aiMode}
        onOpenAiSettings={() => setAiSettingsOpen(true)}
      />

      <div className="flex-1">
        {activeTab === "tracks" && (
          <TracksOverview
            onLaunchSession={handleLaunchSession}
            onOpenLessons={handleOpenLessons}
            onBrowseTrackQuestions={handleBrowseTrackQuestions}
            sessions={sessions}
            completedLessonIds={completedLessonIds}
          />
        )}

        {activeTab === "lessons" && (
          <LessonsView
            initialTrack={lessonTrack}
            initialLevel={lessonLevel}
            completedLessonIds={completedLessonIds}
            onToggleLessonCompleted={handleToggleLessonCompleted}
            onMarkLessonCompleted={handleMarkLessonCompleted}
            onStartMockFromLesson={handleLaunchSession}
          />
        )}

        {/* Keep MockInterviewStudio mounted so active session state is preserved when reviewing a lesson */}
        <div className={activeTab === "interview" ? "block" : "hidden"}>
          <MockInterviewStudio
            pendingLaunch={pendingLaunch}
            onLaunchConsumed={handleLaunchConsumed}
            onSessionActiveChange={setHasActiveSession}
            onSessionCompleted={handleSessionCompleted}
            onViewHistory={() => setActiveTab("history")}
            onReviewLessons={(track, level) => handleOpenLessons(track, level)}
          />
        </div>

        {activeTab === "questions" && (
          <QuestionBank
            initialTrackFilter={questionBankTrack}
            onLaunchSession={handleLaunchSession}
          />
        )}

        {activeTab === "history" && (
          <SessionHistory
            sessions={sessions}
            onDeleteSession={handleDeleteSession}
            onStartNewSession={() => setActiveTab("interview")}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Caliber Technical Interview Studio</span>
          <span>
            Java &amp; Spring · System Design · Algorithms · DevOps · AWS
          </span>
        </div>
      </footer>

      <ApiSettingsModal
        open={aiSettingsOpen}
        onClose={() => setAiSettingsOpen(false)}
        onSettingsChange={(updated) => setAiMode(getActiveAiMode(updated))}
      />
    </div>
  );
}
