import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useProgress } from "../context/ProgressContext";

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
}

export function AccountModal({ open, onClose }: AccountModalProps) {
  const {
    user,
    backendAvailable,
    providers,
    limits,
    authNotice,
    clearAuthNotice,
    loginWith,
    logout,
  } = useAuth();
  const { syncStatus, lastSyncedAt, syncError, forceSyncNow, sfx } =
    useProgress();
  const [signingOut, setSigningOut] = useState(false);

  if (!open) return null;

  const hasAnyProvider = providers.github || providers.google;

  const handleLogout = async () => {
    setSigningOut(true);
    sfx("click");
    await logout();
    setSigningOut(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Cloud className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="account-modal-title"
                className="font-display text-base font-extrabold text-slate-950 dark:text-white"
              >
                Cloud Account &amp; Sync
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Powered by Cloudflare Workers &amp; D1
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close account modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {authNotice && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center justify-between gap-2 border ${
                authNotice.ok
                  ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                  : "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800"
              }`}
            >
              <span>{authNotice.message}</span>
              <button
                type="button"
                onClick={clearAuthNotice}
                className="text-current opacity-60 hover:opacity-100 cursor-pointer"
                aria-label="Dismiss notice"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {user ? (
            <div className="space-y-4">
              {/* Signed-in user profile card */}
              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-11 h-11 rounded-full object-cover border-2 border-emerald-400"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-emerald-500 to-indigo-600 text-white font-black flex items-center justify-center text-base">
                    {user.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                    {user.name}
                  </div>
                  {user.email && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {user.email}
                    </div>
                  )}
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  {limits.userPerHour}/hr AI
                </span>
              </div>

              {/* Sync status row */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    {syncStatus === "syncing" ? (
                      <Loader2 className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
                    ) : syncStatus === "synced" ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <CloudOff className="w-3.5 h-3.5 text-rose-500" />
                    )}
                    D1 Cloud Sync
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {syncStatus === "syncing"
                      ? "Syncing..."
                      : syncStatus === "synced" && lastSyncedAt
                        ? `Synced ${new Date(lastSyncedAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}`
                        : syncStatus === "error"
                          ? "Retry needed"
                          : "Ready"}
                  </span>
                </div>
                {syncError && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    {syncError}
                  </p>
                )}
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      sfx("click");
                      void forceSyncNow();
                    }}
                    disabled={syncStatus === "syncing"}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-extrabold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        syncStatus === "syncing" ? "animate-spin" : ""
                      }`}
                    />
                    Sync Now
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={signingOut}
                    className="py-2 px-3.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 hover:border-rose-400 text-xs font-extrabold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 p-3.5 space-y-1.5">
                <div className="text-xs font-extrabold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Why sign in?
                </div>
                <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc list-inside">
                  <li>
                    Sync XP, streaks, Leitner SRS cards, personal notes &amp;
                    mock sessions across devices via Cloudflare D1.
                  </li>
                  <li>
                    Automatically merges your existing local guest progress on
                    first login (zero data loss).
                  </li>
                  <li>
                    Unlocks {limits.userPerHour}/hr free AI quota (vs{" "}
                    {limits.guestPerHour}/hr for guests).
                  </li>
                </ul>
              </div>

              {backendAvailable && hasAnyProvider ? (
                <div className="space-y-2.5">
                  {providers.github && (
                    <button
                      type="button"
                      onClick={() => loginWith("github")}
                      className="btn-3d w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-white border-slate-700 dark:border-slate-300 text-white dark:text-slate-950 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Continue with GitHub
                    </button>
                  )}
                  {providers.google && (
                    <button
                      type="button"
                      onClick={() => loginWith("google")}
                      className="btn-3d w-full py-2.5 px-4 rounded-xl bg-emerald-500 border-emerald-700 text-white text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Continue with Google
                    </button>
                  )}
                </div>
              ) : (
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                  <div className="font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5">
                    <CloudOff className="w-3.5 h-3.5 text-amber-500" />
                    {backendAvailable
                      ? "OAuth providers not configured yet"
                      : "Static-only host detected"}
                  </div>
                  <p className="leading-relaxed">
                    {backendAvailable
                      ? "Set GITHUB_CLIENT_ID/SECRET or GOOGLE_CLIENT_ID/SECRET via Wrangler secrets to enable one-click OAuth sign-in."
                      : "You are viewing a static build without a Cloudflare Worker backend attached. Progress is saved locally, and you can export/import JSON backups in AI & Backup settings."}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
