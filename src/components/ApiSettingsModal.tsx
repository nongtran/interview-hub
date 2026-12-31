import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  KeyRound,
  RotateCcw,
  Server,
  Upload,
  X,
} from "lucide-react";
import { useProgress } from "../context/ProgressContext";
import { DEFAULT_GEMINI_MODEL } from "../lib/geminiService";
import {
  clearAiSettings,
  getActiveAiMode,
  getEnvApiBaseUrl,
  getEnvGeminiModel,
  loadAiSettings,
  saveAiSettings,
  type AiClientSettings,
} from "../services/aiClient";

interface ApiSettingsModalProps {
  open: boolean;
  onClose: () => void;
  onSettingsChange?: (settings: AiClientSettings) => void;
}

export function ApiSettingsModal({
  open,
  onClose,
  onSettingsChange,
}: ApiSettingsModalProps) {
  const {
    exportProgressJson,
    importProgressJson,
    resetAllProgress,
    sfx,
  } = useProgress();

  const [apiKey, setApiKey] = useState("");
  const [apiBaseUrl, setApiBaseUrl] = useState("");
  const [model, setModel] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const current = loadAiSettings();
    setApiKey(current.apiKey);
    setApiBaseUrl(current.apiBaseUrl);
    setModel(current.model);
    setSavedNotice(false);
    setBackupNotice(null);
    setConfirmReset(false);
  }, [open]);

  if (!open) return null;

  const previewSettings: AiClientSettings = { apiKey, apiBaseUrl, model };
  const activeMode = getActiveAiMode(previewSettings);
  const envApiBaseUrl = getEnvApiBaseUrl();
  const defaultModel = getEnvGeminiModel() || DEFAULT_GEMINI_MODEL;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = saveAiSettings({ apiKey, apiBaseUrl, model });
    onSettingsChange?.(updated);
    setSavedNotice(true);
    sfx("correct");
    setTimeout(() => {
      onClose();
    }, 350);
  };

  const handleResetAi = () => {
    const cleared = clearAiSettings();
    setApiKey(cleared.apiKey);
    setApiBaseUrl(cleared.apiBaseUrl);
    setModel(cleared.model);
    onSettingsChange?.(cleared);
    setSavedNotice(false);
  };

  const handleExportJson = () => {
    sfx("click");
    const json = exportProgressJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `caliber-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice({
      ok: true,
      message: "Backup JSON downloaded (XP, SRS deck, personal notes & sessions).",
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const result = importProgressJson(text);
    setBackupNotice(result);
    sfx(result.ok ? "victory" : "wrong");
    e.target.value = "";
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-settings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="ai-settings-title"
                className="font-display text-base font-extrabold text-slate-950 dark:text-white"
              >
                AI Connection &amp; Progress Backup
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure Gemini BYOK / backend proxy and export/import study
                progress.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          {/* Active Mode Pill */}
          <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs">
            <span className="font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-slate-400" />
              Active AI Mode
            </span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              {activeMode === "byok"
                ? "Browser API Key (BYOK)"
                : activeMode === "remote-backend"
                  ? "Remote Backend API"
                  : "Same-Origin Server (/api)"}
            </span>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label
                htmlFor="gemini-api-key"
                className="block text-xs font-extrabold text-slate-800 dark:text-slate-200"
              >
                Gemini API Key (Browser BYOK — optional; Offline Self-Eval works
                without a key)
              </label>
              <input
                id="gemini-api-key"
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIza..."
                autoComplete="off"
                className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="remote-api-base"
                  className="block text-xs font-extrabold text-slate-800 dark:text-slate-200"
                >
                  Remote Backend URL
                </label>
                <input
                  id="remote-api-base"
                  type="url"
                  value={apiBaseUrl}
                  onChange={(e) => setApiBaseUrl(e.target.value)}
                  placeholder={
                    envApiBaseUrl ||
                    "https://caliber-interview-hub.your-subdomain.workers.dev"
                  }
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="gemini-model-override"
                  className="block text-xs font-extrabold text-slate-800 dark:text-slate-200"
                >
                  Model Override (BYOK)
                </label>
                <input
                  id="gemini-model-override"
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder={defaultModel}
                  className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Progress Backup & Sync Section */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Progress Backup &amp; Portability (JSON)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Export or restore your XP, Streak, SRS Deck, Personal Q&amp;A
                Notes, and Mock Interview History across browsers/devices.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="btn-3d flex-1 py-2 px-3 rounded-xl bg-slate-900 dark:bg-emerald-500 border-slate-700 dark:border-emerald-700 text-white dark:text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export Progress JSON
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-2 px-3 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON Backup
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {backupNotice && (
              <div
                className={`text-xs font-bold flex items-center gap-1.5 ${
                  backupNotice.ok
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{backupNotice.message}</span>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-[11px] font-bold text-slate-400 hover:text-rose-500 inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset all study progress
                </button>
              ) : (
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold text-rose-600 dark:text-rose-400">
                    Clear all XP, notes &amp; sessions?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      resetAllProgress();
                      setConfirmReset(false);
                      setBackupNotice({
                        ok: true,
                        message: "All local progress reset to fresh Day-1 state.",
                      });
                    }}
                    className="px-2 py-0.5 rounded bg-rose-600 text-white font-extrabold cursor-pointer"
                  >
                    Yes, Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-slate-500 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleResetAi}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
            >
              Clear AI keys
            </button>
            <div className="flex items-center gap-2.5">
              {savedNotice && (
                <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                  Saved!
                </span>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                className="btn-3d px-4 py-2 text-xs font-extrabold text-white bg-emerald-500 border-emerald-700 hover:bg-emerald-400 rounded-xl cursor-pointer"
              >
                Save AI Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
