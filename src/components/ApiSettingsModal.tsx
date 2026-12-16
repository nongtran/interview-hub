import { useEffect, useState } from "react";
import { KeyRound, Server, X } from "lucide-react";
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
  const [apiKey, setApiKey] = useState("");
  const [apiBaseUrl, setApiBaseUrl] = useState("");
  const [model, setModel] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!open) return;
    const current = loadAiSettings();
    setApiKey(current.apiKey);
    setApiBaseUrl(current.apiBaseUrl);
    setModel(current.model);
    setSavedNotice(false);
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
    setTimeout(() => {
      onClose();
    }, 350);
  };

  const handleReset = () => {
    const cleared = clearAiSettings();
    setApiKey(cleared.apiKey);
    setApiBaseUrl(cleared.apiBaseUrl);
    setModel(cleared.model);
    onSettingsChange?.(cleared);
    setSavedNotice(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-settings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#0369A1] flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="ai-settings-title"
                className="font-display text-base font-semibold text-slate-950"
              >
                AI Connection Settings
              </h2>
              <p className="text-xs text-slate-500">
                Configure Gemini access for static hosting (GitHub Pages) or a
                custom backend.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close AI settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5">
          {/* Active Mode Pill */}
          <div className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs">
            <span className="font-medium text-slate-600 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-slate-500" />
              Active mode
            </span>
            <span className="font-mono font-medium text-[#0369A1]">
              {activeMode === "byok"
                ? "Browser API Key (BYOK)"
                : activeMode === "remote-backend"
                ? "Remote Backend API"
                : "Same-Origin Server (/api)"}
            </span>
          </div>

          {/* Option 1: BYOK */}
          <div className="space-y-1.5">
            <label
              htmlFor="gemini-api-key"
              className="block text-xs font-semibold text-slate-800"
            >
              Gemini API Key (Browser BYOK — recommended for GitHub Pages)
            </label>
            <input
              id="gemini-api-key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza..."
              autoComplete="off"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/25 focus:border-[#0284C7]"
            />
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Stored only in your browser&apos;s <code className="font-mono">localStorage</code>{" "}
              and sent directly to Google Gemini. Leave blank when using Vercel
              or a local server.
            </p>
          </div>

          {/* Option 2: Remote Backend */}
          <div className="space-y-1.5">
            <label
              htmlFor="remote-api-base"
              className="block text-xs font-semibold text-slate-800"
            >
              Remote Backend URL (optional)
            </label>
            <input
              id="remote-api-base"
              type="url"
              value={apiBaseUrl}
              onChange={(e) => setApiBaseUrl(e.target.value)}
              placeholder={envApiBaseUrl || "https://your-app.vercel.app"}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/25 focus:border-[#0284C7]"
            />
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Point GitHub Pages at your Vercel deployment&apos;s{" "}
              <code className="font-mono">/api</code> endpoints (ignored if a
              browser API key is set above).
            </p>
          </div>

          {/* Optional Model Override */}
          <div className="space-y-1.5">
            <label
              htmlFor="gemini-model-override"
              className="block text-xs font-semibold text-slate-800"
            >
              Model Override (BYOK only, optional)
            </label>
            <input
              id="gemini-model-override"
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder={defaultModel}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/25 focus:border-[#0284C7]"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Reset to defaults
            </button>
            <div className="flex items-center gap-2.5">
              {savedNotice && (
                <span className="text-xs font-medium text-emerald-600">
                  Saved
                </span>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-[#0369A1] hover:bg-[#075985] rounded-lg transition-colors cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
