import { KeyRound } from "lucide-react";
import type { NavTab } from "../types/interview";
import type { AiConnectionMode } from "../services/aiClient";

interface HeaderProps {
  activeTab: NavTab;
  onNavigate: (tab: NavTab) => void;
  onQuickStart: () => void;
  hasActiveSession: boolean;
  aiMode: AiConnectionMode;
  onOpenAiSettings: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: "tracks", label: "Tracks" },
  { id: "lessons", label: "Lessons" },
  { id: "interview", label: "Mock Interview" },
  { id: "questions", label: "Question Bank" },
  { id: "history", label: "Session History" },
];

export function Header({
  activeTab,
  onNavigate,
  onQuickStart,
  hasActiveSession,
  aiMode,
  onOpenAiSettings,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate("tracks")}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-[#0369A1] transition-colors"
        >
          Caliber
        </button>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? "text-slate-950"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0284C7]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: AI settings & primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAiSettings}
            title="AI Connection Settings (API Key / Backend URL)"
            className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-950 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {aiMode === "byok"
                ? "BYOK Key"
                : aiMode === "remote-backend"
                ? "Remote API"
                : "AI Settings"}
            </span>
          </button>
          <button
            type="button"
            onClick={hasActiveSession ? () => onNavigate("interview") : onQuickStart}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasActiveSession ? "Resume Session" : "Start Mock Session"}
          </button>
        </div>
      </div>

      {/* Compact mobile nav row */}
      <nav
        aria-label="Mobile"
        className="flex md:hidden items-center gap-5 px-6 border-t border-slate-100 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative py-2.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? "text-slate-950" : "text-slate-600"
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0284C7]"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
