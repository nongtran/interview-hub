import React, { useCallback, useState } from "react";
import {
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Cloud,
  Compass,
  Flame,
  GraduationCap,
  Library,
  Map,
  Mic,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  SlidersHorizontal,
  Sun,
  Target,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useProgress } from "../context/ProgressContext";
import { FLAGSHIP_TRACKS } from "../data/curriculum";
import { getLessonById } from "../data/lessons";
import { JOURNEY_THEMES } from "../lib/themes";
import { getActiveAiMode, type AiConnectionMode } from "../services/aiClient";
import type {
  DifficultyLevel,
  Journey,
  JourneyStage,
  NavTab,
  SessionLaunchConfig,
  TrackId,
} from "../types/interview";
import { AccountModal } from "./AccountModal";
import { ApiSettingsModal } from "./ApiSettingsModal";
import { JourneyMap } from "./JourneyMap";
import { LearningPathView } from "./LearningPathView";
import { LessonsView } from "./LessonsView";
import { MockInterviewStudio } from "./MockInterviewStudio";
import { QuestionBank } from "./QuestionBank";
import { ResourcesView } from "./ResourcesView";
import { StageArena } from "./StageArena";

export function AppShell() {
  const { user, authNotice, clearAuthNotice, refreshAuth } = useAuth();
  const {
    progress,
    sessions,
    readiness,
    dueSrsCount,
    syncStatus,
    claimQuest,
    toggleLessonCompleted,
    markLessonCompleted,
    recordCompletedSession,
    deleteCompletedSession,
    updateSettings,
    sfx,
  } = useProgress();

  const [activeTab, setActiveTab] = useState<NavTab>("path");
  const [lessonTrack, setLessonTrack] = useState<TrackId>("java-spring");
  const [lessonLevel, setLessonLevel] = useState<DifficultyLevel | "all">(
    "all"
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string | undefined>(
    undefined
  );
  const [qaInitialSubTab, setQaInitialSubTab] = useState<"bank" | "srs">(
    "bank"
  );
  const [pendingLaunch, setPendingLaunch] =
    useState<SessionLaunchConfig | null>(null);
  const [hasActiveSession, setHasActiveSession] = useState(false);
  const [aiSettingsOpen, setAiSettingsOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [aiMode, setAiMode] = useState<AiConnectionMode>(() =>
    getActiveAiMode()
  );

  const [playingSession, setPlayingSession] = useState<{
    journey: Journey;
    stage: JourneyStage;
  } | null>(null);

  const dailyGoalPct = Math.min(
    100,
    Math.round((progress.dailyXp / Math.max(1, progress.dailyGoal)) * 100)
  );

  const masteredSrsCount = Object.values(progress.srsDeck).filter(
    (c) => c.box >= 4
  ).length;

  const handleLaunchMock = useCallback((config: SessionLaunchConfig) => {
    setPlayingSession(null);
    setPendingLaunch(config);
    setActiveTab("interview");
  }, []);

  const handleOpenLessonById = useCallback((lessonId: string) => {
    const lesson = getLessonById(lessonId);
    setPlayingSession(null);
    if (lesson) {
      setLessonTrack(lesson.track);
      setLessonLevel("all");
      setSelectedLessonId(lesson.id);
    }
    setActiveTab("lessons");
  }, []);

  const handleOpenLessonsTrack = useCallback(
    (track: TrackId, level: DifficultyLevel | "all" = "all") => {
      setLessonTrack(track);
      setLessonLevel(level);
      setSelectedLessonId(undefined);
      setActiveTab("lessons");
    },
    []
  );

  const handlePlayStage = useCallback(
    (journey: Journey, stage: JourneyStage) => {
      if (stage.type === "lesson" && stage.lessonId) {
        handleOpenLessonById(stage.lessonId);
        return;
      }
      setPlayingSession({ journey, stage });
    },
    [handleOpenLessonById]
  );

  const handleLaunchConsumed = useCallback(() => {
    setPendingLaunch(null);
  }, []);

  const navItems: Array<{
    id: NavTab;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
    badge?: number | string;
    pulse?: boolean;
  }> = [
    {
      id: "path",
      label: "Learning Path",
      shortLabel: "Path",
      icon: <Map className="w-5 h-5" />,
      badge: readiness.shortBadge,
    },
    {
      id: "journey",
      label: "Journey Map",
      shortLabel: "Journey",
      icon: <Compass className="w-5 h-5" />,
    },
    {
      id: "lessons",
      label: "Deep Lessons",
      shortLabel: "Lessons",
      icon: <GraduationCap className="w-5 h-5" />,
    },
    {
      id: "qa",
      label: "Interview Q&A",
      shortLabel: "Q&A",
      icon: <Brain className="w-5 h-5" />,
      badge: dueSrsCount > 0 ? dueSrsCount : undefined,
    },
    {
      id: "interview",
      label: "Mock Interview",
      shortLabel: "Mock",
      icon: <Mic className="w-5 h-5" />,
      badge: hasActiveSession ? "LIVE" : undefined,
      pulse: hasActiveSession,
    },
    {
      id: "resources",
      label: "Reference Library",
      shortLabel: "Library",
      icon: <Library className="w-5 h-5" />,
    },
  ];

  // Focused full-width StageArena when playing an interactive Journey stage
  if (playingSession) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-6 px-4 sm:px-6">
        <StageArena
          journey={playingSession.journey}
          stage={playingSession.stage}
          onExit={() => setPlayingSession(null)}
          onOpenLesson={handleOpenLessonById}
          onLaunchMock={handleLaunchMock}
        />
      </div>
    );
  }

  const showLeftSidebar = progress.settings.showLeftSidebar ?? true;
  const showRightSidebar = progress.settings.showRightSidebar ?? true;

  const toggleLeftSidebar = () => {
    sfx("click");
    updateSettings({ showLeftSidebar: !showLeftSidebar });
  };

  const toggleRightSidebar = () => {
    sfx("click");
    updateSettings({ showRightSidebar: !showRightSidebar });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row max-w-[1480px] mx-auto">
      {/* ================================================================= */}
      {/* DESKTOP LEFT SIDEBAR                                              */}
      {/* ================================================================= */}
      {showLeftSidebar && (
        <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sticky top-0 h-screen justify-between">
          <div className="space-y-6">
            {/* Brand + Collapse Button */}
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-indigo-600 text-white flex items-center justify-center font-black text-xl shadow-md shrink-0">
                  C
                </div>
                <div className="min-w-0">
                  <div className="font-black text-xl tracking-tight text-slate-900 dark:text-white leading-none">
                    Caliber
                  </div>
                  <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">
                    Senior • Staff • Principal
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleLeftSidebar}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                title="Hide left navigation sidebar"
                aria-label="Hide left navigation sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>

          {/* Nav Links */}
          <nav className="space-y-1.5" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sfx("click");
                    if (item.id === "qa") setQaInitialSubTab("bank");
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl font-extrabold text-sm transition-all border-2 cursor-pointer ${
                    active
                      ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300"
                      : "border-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {item.icon}
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-white text-[10px] font-black ${
                        item.pulse
                          ? "bg-emerald-500 animate-pulse"
                          : item.id === "path"
                            ? "bg-indigo-600"
                            : "bg-rose-500"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Utility Controls */}
        <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              sfx("click");
              setAccountModalOpen(true);
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-950 text-xs font-extrabold text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800 flex items-center justify-between gap-2 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2 min-w-0">
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-4 h-4 rounded-full object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <Cloud className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">
                {user ? user.name : "Sign in & Sync"}
              </span>
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-white/90 dark:bg-slate-900 text-[10px] font-mono text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 shrink-0">
              {user
                ? syncStatus === "syncing"
                  ? "SYNC"
                  : syncStatus === "error"
                    ? "ERR"
                    : "D1"
                : "FREE"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx("click");
              setAiSettingsOpen(true);
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              AI &amp; Backup
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 text-[10px] font-mono text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
              {aiMode === "byok"
                ? "BYOK"
                : aiMode === "remote-backend"
                  ? "API"
                  : "AUTO"}
            </span>
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                updateSettings({
                  soundEnabled: !progress.settings.soundEnabled,
                });
              }}
              className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {progress.settings.soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-500" /> SFX On
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" /> Muted
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                sfx("click");
                updateSettings({ darkMode: !progress.settings.darkMode });
              }}
              className="p-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              aria-label="Toggle light/dark theme"
            >
              {progress.settings.darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-500" />
              )}
            </button>
          </div>
          <p className="text-[10px] text-slate-400 text-center leading-snug">
            Java/Spring • System Design • Agentic AI • FDE
          </p>
        </div>
      </aside>
      )}

      {/* ================================================================= */}
      {/* MOBILE TOP HUD                                                    */}
      {/* ================================================================= */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b-2 border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-indigo-600 text-white flex items-center justify-center font-black">
            C
          </div>
          <span className="font-black text-base tracking-tight text-slate-900 dark:text-white">
            Caliber
          </span>
        </div>
        <div className="flex items-center gap-2.5 text-xs font-extrabold">
          <span className="flex items-center gap-0.5 text-orange-500">
            <Flame className="w-4 h-4 fill-orange-500" /> {progress.streak}
          </span>
          <span className="flex items-center gap-0.5 text-amber-500">
            <Zap className="w-4 h-4 fill-amber-400" /> {progress.xp}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-black">
            {readiness.shortBadge}
          </span>
          <button
            type="button"
            onClick={() =>
              updateSettings({ darkMode: !progress.settings.darkMode })
            }
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            aria-label="Toggle theme"
          >
            {progress.settings.darkMode ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-500" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setAccountModalOpen(true)}
            className={`p-1.5 rounded-lg ${
              user
                ? "bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300"
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            }`}
            aria-label="Open Cloud Account and Sync"
          >
            <Cloud className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAiSettingsOpen(true)}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            aria-label="Open AI & Backup Settings"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* ================================================================= */}
      {/* MAIN CONTENT WORKSPACE                                            */}
      {/* ================================================================= */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10">
        {authNotice && (
          <div
            className={`mb-4 rounded-xl px-4 py-2.5 text-xs font-bold flex items-center justify-between gap-2 border ${
              authNotice.ok
                ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                : "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800"
            }`}
          >
            <span>{authNotice.message}</span>
            <button
              type="button"
              onClick={clearAuthNotice}
              className="px-2 py-0.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
        {/* Desktop Sidebar Toggle Bar */}
        <div className="hidden lg:flex items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={toggleLeftSidebar}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer shrink-0 ${
                showLeftSidebar
                  ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400"
                  : "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300"
              }`}
              aria-label={
                showLeftSidebar
                  ? "Collapse left sidebar"
                  : "Expand left sidebar"
              }
              title={
                showLeftSidebar
                  ? "Collapse left sidebar"
                  : "Expand left sidebar"
              }
            >
              {showLeftSidebar ? (
                <>
                  <PanelLeftClose className="w-4 h-4" />
                  <span>Hide Menu</span>
                </>
              ) : (
                <>
                  <PanelLeftOpen className="w-4 h-4" />
                  <span>Show Menu</span>
                </>
              )}
            </button>

            {/* Compact inline nav pills when left sidebar is hidden */}
            {!showLeftSidebar && (
              <nav
                className="flex items-center gap-1 overflow-x-auto"
                aria-label="Quick navigation"
              >
                {navItems.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        sfx("click");
                        if (item.id === "qa") setQaInitialSubTab("bank");
                        setActiveTab(item.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold transition-all shrink-0 cursor-pointer ${
                        active
                          ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-400 dark:border-emerald-700"
                          : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent"
                      }`}
                    >
                      {item.shortLabel}
                      {item.badge !== undefined && (
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-white text-[10px] font-black leading-none ${
                            item.pulse
                              ? "bg-emerald-500 animate-pulse"
                              : item.id === "path"
                                ? "bg-indigo-600"
                                : "bg-rose-500"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            )}
          </div>

          <button
            type="button"
            onClick={toggleRightSidebar}
            className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer shrink-0 ${
              showRightSidebar
                ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400"
                : "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300"
            }`}
            aria-label={
              showRightSidebar
                ? "Collapse right readiness panel"
                : "Expand right readiness panel"
            }
            title={
              showRightSidebar
                ? "Collapse right readiness panel"
                : "Expand right readiness panel"
            }
          >
            {showRightSidebar ? (
              <>
                <span>Hide Readiness</span>
                <PanelRightClose className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Show Readiness</span>
                <PanelRightOpen className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {activeTab === "path" && (
          <LearningPathView
            onPlayStage={handlePlayStage}
            onOpenJourneyMap={() => setActiveTab("journey")}
            onOpenQaSrs={() => {
              setQaInitialSubTab("srs");
              setActiveTab("qa");
            }}
            onOpenMockInterview={() => setActiveTab("interview")}
            onOpenResources={() => setActiveTab("resources")}
          />
        )}

        {activeTab === "journey" && (
          <JourneyMap onPlayStage={handlePlayStage} />
        )}

        {activeTab === "lessons" && (
          <LessonsView
            initialTrack={lessonTrack}
            initialLevel={lessonLevel}
            initialLessonId={selectedLessonId}
            completedLessonIds={progress.completedLessonIds}
            onToggleLessonCompleted={toggleLessonCompleted}
            onMarkLessonCompleted={markLessonCompleted}
            onStartMockFromLesson={handleLaunchMock}
          />
        )}

        {activeTab === "qa" && (
          <QuestionBank
            initialTrackFilter="all"
            initialSubTab={qaInitialSubTab}
            onLaunchSession={handleLaunchMock}
          />
        )}

        {/* Keep MockInterviewStudio mounted so active sessions stay alive across tab switches */}
        <div className={activeTab === "interview" ? "block" : "hidden"}>
          <MockInterviewStudio
            pendingLaunch={pendingLaunch}
            onLaunchConsumed={handleLaunchConsumed}
            onSessionActiveChange={setHasActiveSession}
            onSessionCompleted={recordCompletedSession}
            sessions={sessions}
            onDeleteSession={deleteCompletedSession}
            onReviewLessons={(track, level) =>
              handleOpenLessonsTrack(track, level)
            }
            onOpenAiSettings={() => setAiSettingsOpen(true)}
          />
        </div>

        {activeTab === "resources" && (
          <ResourcesView
            onOpenQa={() => {
              setQaInitialSubTab("srs");
              setActiveTab("qa");
            }}
          />
        )}
      </main>

      {/* ================================================================= */}
      {/* DESKTOP RIGHT READINESS & PROGRESS RAIL                           */}
      {/* ================================================================= */}
      {showRightSidebar && (
        <aside className="hidden xl:block w-80 shrink-0 p-6 space-y-5 border-l-2 border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Readiness Rail
            </span>
            <button
              type="button"
              onClick={toggleRightSidebar}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Hide readiness sidebar"
              aria-label="Hide readiness sidebar"
            >
              <PanelRightClose className="w-4 h-4" />
            </button>
          </div>

          {/* Top 2x2 KPI Grid (Professional Gamification — No Heart Lockouts) */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="card-surface p-3 flex items-center gap-2.5">
            <Flame className="w-6 h-6 text-orange-500 fill-orange-500 shrink-0" />
            <div>
              <div className="text-base font-black leading-none text-slate-900 dark:text-white">
                {progress.streak} {progress.streak === 1 ? "day" : "days"}
              </div>
              <div className="text-[11px] font-bold text-slate-400 mt-0.5">
                Study Streak
              </div>
            </div>
          </div>

          <div className="card-surface p-3 flex items-center gap-2.5">
            <Zap className="w-6 h-6 text-amber-500 fill-amber-400 shrink-0" />
            <div>
              <div className="text-base font-black leading-none text-slate-900 dark:text-white">
                {progress.xp} XP
              </div>
              <div className="text-[11px] font-bold text-slate-400 mt-0.5">
                Total XP
              </div>
            </div>
          </div>

          <div className="card-surface p-3 flex items-center gap-2.5">
            <Award className="w-6 h-6 text-indigo-500 shrink-0" />
            <div>
              <div className="text-base font-black leading-none text-slate-900 dark:text-white">
                {readiness.shortBadge}
              </div>
              <div className="text-[11px] font-bold text-slate-400 mt-0.5">
                Readiness Rank
              </div>
            </div>
          </div>

          <div className="card-surface p-3 flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-emerald-500 shrink-0" />
            <div>
              <div className="text-base font-black leading-none text-slate-900 dark:text-white">
                {masteredSrsCount}/{Object.keys(progress.srsDeck).length}
              </div>
              <div className="text-[11px] font-bold text-slate-400 mt-0.5">
                SRS Mastered
              </div>
            </div>
          </div>
        </div>

        {/* Today's Goal Card */}
        <div className="card-surface p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-emerald-500" />
              Today&apos;s Goal
            </span>
            <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
              {progress.dailyXp}/{progress.dailyGoal} XP
            </span>
          </div>
          <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
              style={{ width: `${dailyGoalPct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {dailyGoalPct >= 100
              ? "🎉 Daily target crushed! Keep compounding your Staff+ edge."
              : `${Math.max(0, progress.dailyGoal - progress.dailyXp)} XP left to hit today's prep goal.`}
          </p>
        </div>

        {/* 5-Pillar Mastery Meters */}
        <div className="card-surface p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
              📊 5-Pillar Readiness
            </h3>
            <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">
              {readiness.overallPct}%
            </span>
          </div>
          <div className="space-y-2.5">
            {FLAGSHIP_TRACKS.map((track) => {
              const pct = readiness.pillarPct[track.id] || 0;
              const theme = JOURNEY_THEMES[track.theme];
              return (
                <div key={track.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <span>{track.emoji}</span>
                      <span>{track.shortName}</span>
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${theme.progressBar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Daily Quests */}
        <div className="card-surface p-4 space-y-3">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
            🎯 Daily Quests
          </h3>
          <div className="space-y-2.5">
            {progress.quests.items.map((q) => {
              const pct = Math.min(
                100,
                Math.round((q.progress / q.target) * 100)
              );
              const canClaim = !q.claimed && q.progress >= q.target;
              return (
                <div
                  key={q.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-snug">
                      {q.title}
                    </span>
                    <span className="shrink-0 text-[11px] font-black text-amber-600 dark:text-amber-400">
                      +{q.xpReward} XP
                    </span>
                  </div>
                  <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-400 tabular-nums">
                      {q.progress}/{q.target}
                    </span>
                    {q.claimed ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-extrabold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Claimed
                      </span>
                    ) : canClaim ? (
                      <button
                        type="button"
                        onClick={() => {
                          sfx("victory");
                          claimQuest(q.id);
                        }}
                        className="px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black hover:bg-amber-300 animate-pulse cursor-pointer"
                      >
                        Claim!
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </aside>
      )}

      {/* ================================================================= */}
      {/* MOBILE BOTTOM 6-TAB NAVIGATION                                    */}
      {/* ================================================================= */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white dark:bg-slate-900 border-t-2 border-slate-200 dark:border-slate-800 px-1.5 py-1.5 grid grid-cols-6 gap-0.5"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sfx("click");
                setActiveTab(item.id);
              }}
              className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-extrabold transition ${
                active
                  ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {item.icon}
              <span className="mt-0.5 truncate max-w-full px-0.5">
                {item.shortLabel}
              </span>
              {item.badge !== undefined && typeof item.badge === "number" && (
                <span className="absolute top-0.5 right-2 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <ApiSettingsModal
        open={aiSettingsOpen}
        onClose={() => setAiSettingsOpen(false)}
        onSettingsChange={(updated) => {
          setAiMode(getActiveAiMode(updated));
          void refreshAuth();
        }}
      />

      <AccountModal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
      />
    </div>
  );
}
