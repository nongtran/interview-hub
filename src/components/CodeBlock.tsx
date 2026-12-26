import React, { useState } from "react";
import { Highlight, type PrismTheme } from "prism-react-renderer";
import { Check, Copy, WrapText } from "lucide-react";
import { Prism } from "../utils/prismSetup";

export interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  showLineNumbers?: boolean;
  className?: string;
}

const DARK_IDE_THEME: PrismTheme = {
  plain: {
    color: "#e2e8f0",
    backgroundColor: "#0d1117",
  },
  styles: [
    {
      types: ["comment", "prolog", "doctype", "cdata"],
      style: { color: "#64748b", fontStyle: "italic" },
    },
    {
      types: ["punctuation", "operator"],
      style: { color: "#94a3b8" },
    },
    {
      types: ["namespace"],
      style: { opacity: 0.85 },
    },
    {
      types: ["keyword", "atrule", "control", "directive"],
      style: { color: "#c084fc", fontWeight: "500" },
    },
    {
      types: ["class-name", "builtin", "maybe-class-name", "type"],
      style: { color: "#fbbf24" },
    },
    {
      types: ["function", "method", "property-access"],
      style: { color: "#38bdf8" },
    },
    {
      types: ["string", "char", "attr-value", "template-string"],
      style: { color: "#34d399" },
    },
    {
      types: ["number", "boolean", "constant", "symbol"],
      style: { color: "#fb923c" },
    },
    {
      types: ["annotation", "decorator", "important"],
      style: { color: "#f472b6", fontWeight: "500" },
    },
    {
      types: ["tag", "selector", "property", "attr-name", "key"],
      style: { color: "#7dd3fc" },
    },
    {
      types: ["variable", "parameter"],
      style: { color: "#e2e8f0" },
    },
    {
      types: ["regex"],
      style: { color: "#facc15" },
    },
  ],
};

interface LanguageMeta {
  label: string;
  prismLang: string;
  badgeClass: string;
  isDiagram?: boolean;
}

const LANGUAGE_META: Record<string, LanguageMeta> = {
  java: {
    label: "Java",
    prismLang: "java",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  typescript: {
    label: "TypeScript",
    prismLang: "typescript",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  ts: {
    label: "TypeScript",
    prismLang: "typescript",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  tsx: {
    label: "TSX",
    prismLang: "tsx",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  javascript: {
    label: "JavaScript",
    prismLang: "javascript",
    badgeClass: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30",
  },
  js: {
    label: "JavaScript",
    prismLang: "javascript",
    badgeClass: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30",
  },
  python: {
    label: "Python",
    prismLang: "python",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  py: {
    label: "Python",
    prismLang: "python",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  sql: {
    label: "SQL",
    prismLang: "sql",
    badgeClass: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  },
  yaml: {
    label: "YAML",
    prismLang: "yaml",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
  yml: {
    label: "YAML",
    prismLang: "yaml",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
  terraform: {
    label: "Terraform",
    prismLang: "hcl",
    badgeClass: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  },
  hcl: {
    label: "HCL",
    prismLang: "hcl",
    badgeClass: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  },
  bash: {
    label: "Bash",
    prismLang: "bash",
    badgeClass: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  },
  sh: {
    label: "Shell",
    prismLang: "bash",
    badgeClass: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  },
  json: {
    label: "JSON",
    prismLang: "json",
    badgeClass: "bg-teal-500/15 text-teal-300 border-teal-500/30",
  },
  dockerfile: {
    label: "Dockerfile",
    prismLang: "docker",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  docker: {
    label: "Dockerfile",
    prismLang: "docker",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  lua: {
    label: "Lua",
    prismLang: "lua",
    badgeClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  },
  promql: {
    label: "PromQL",
    prismLang: "promql",
    badgeClass: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  },
  nginx: {
    label: "NGINX",
    prismLang: "nginx",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  markdown: {
    label: "Markdown",
    prismLang: "markdown",
    badgeClass: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  },
  md: {
    label: "Markdown",
    prismLang: "markdown",
    badgeClass: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  },
  properties: {
    label: "Properties",
    prismLang: "properties",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  architecture: {
    label: "Architecture",
    prismLang: "architecture",
    badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    isDiagram: true,
  },
  spec: {
    label: "Spec",
    prismLang: "spec",
    badgeClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    isDiagram: true,
  },
  pseudocode: {
    label: "Pseudocode",
    prismLang: "typescript",
    badgeClass: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  },
};

function resolveLanguageMeta(rawLang?: string): LanguageMeta {
  const key = (rawLang || "code").trim().toLowerCase();
  if (LANGUAGE_META[key]) {
    return LANGUAGE_META[key];
  }
  return {
    label: rawLang ? rawLang.trim() : "Code",
    prismLang: "typescript",
    badgeClass: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  };
}

/**
 * Custom lightweight highlighter for ASCII architecture diagrams and specs:
 * highlights flow arrows, bracketed labels, latency/scale metrics, comments,
 * and section headers so system design flows read like crisp blueprints.
 */
function renderDiagramLine(line: string): React.ReactNode {
  const trimmed = line.trim();
  if (trimmed.startsWith("//") || trimmed.startsWith("#") || trimmed.startsWith("--")) {
    return <span className="text-slate-500 italic">{line}</span>;
  }

  const tokenRegex =
    /(\|--?>|<--+|-->|->|=>|\|->|\[[^\]]+\]|(?:<=?|>=?|~)?\d+(?:\.\d+)?(?:%|ms|µs|ns|s|k|M|B|GB|TB|MB|KB|x| QPS| RPS)?\b|\b(?:BEGIN TX|COMMIT TX|POST|GET|PUT|DELETE|HTTP \d{3}|O\([^)]+\)|SELECT|INSERT|UPDATE)\b|"[^"]*")/g;

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      const before = line.slice(lastIndex, match.index);
      // Highlight leading section heading like "Read Path:"
      if (lastIndex === 0 && /^[A-Za-z0-9 /()_-]+:\s*/.test(before)) {
        const colonIdx = before.indexOf(":");
        parts.push(
          <span key={key++} className="text-violet-300 font-semibold">
            {before.slice(0, colonIdx + 1)}
          </span>
        );
        parts.push(
          <React.Fragment key={key++}>{before.slice(colonIdx + 1)}</React.Fragment>
        );
      } else {
        parts.push(<React.Fragment key={key++}>{before}</React.Fragment>);
      }
    }

    const token = match[0];
    let cls = "text-slate-200";
    if (/^(\|--?>|<--+|-->|->|=>|\|->)$/.test(token)) {
      cls = "text-sky-400 font-semibold";
    } else if (token.startsWith("[") && token.endsWith("]")) {
      cls = "text-amber-300";
    } else if (token.startsWith('"') && token.endsWith('"')) {
      cls = "text-emerald-300";
    } else if (
      /^(BEGIN TX|COMMIT TX|POST|GET|PUT|DELETE|HTTP \d{3}|SELECT|INSERT|UPDATE)$/.test(
        token
      )
    ) {
      cls = "text-fuchsia-300 font-semibold";
    } else {
      cls = "text-emerald-300 font-medium";
    }

    parts.push(
      <span key={key++} className={cls}>
        {token}
      </span>
    );
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    const tail = line.slice(lastIndex);
    if (lastIndex === 0 && /^[A-Za-z0-9 /()_-]+:\s*/.test(tail)) {
      const colonIdx = tail.indexOf(":");
      parts.push(
        <span key={key++} className="text-violet-300 font-semibold">
          {tail.slice(0, colonIdx + 1)}
        </span>
      );
      parts.push(
        <React.Fragment key={key++}>{tail.slice(colonIdx + 1)}</React.Fragment>
      );
    } else {
      parts.push(<React.Fragment key={key++}>{tail}</React.Fragment>);
    }
  }

  return parts.length > 0 ? parts : line || " ";
}

export function CodeBlock({
  code,
  language = "code",
  title,
  showLineNumbers,
  className = "",
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [wrapLines, setWrapLines] = useState(false);

  const normalized = code.replace(/\r\n/g, "\n").replace(/\n$/, "");
  const lines = normalized.split("\n");
  const meta = resolveLanguageMeta(language);
  const shouldShowLineNumbers =
    showLineNumbers !== undefined
      ? showLineNumbers
      : !meta.isDiagram && lines.length >= 3;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(normalized);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      className={`code-block my-3 rounded-xl border border-slate-800 bg-[#0d1117] text-slate-100 shadow-sm overflow-hidden ${className}`}
    >
      {/* IDE-style Header Bar */}
      <div className="flex items-center justify-between gap-3 px-3.5 py-2 border-b border-slate-800/90 bg-[#161b22]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
          </div>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold border ${meta.badgeClass}`}
          >
            {meta.label}
          </span>
          {title && (
            <span className="text-xs font-mono text-slate-400 truncate">
              {title}
            </span>
          )}
          <span className="hidden sm:inline text-[11px] font-mono text-slate-500 tabular-nums whitespace-nowrap shrink-0">
            {lines.length} {lines.length === 1 ? "line" : "lines"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setWrapLines((w) => !w)}
            title={wrapLines ? "Disable word wrap" : "Wrap long lines"}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
              wrapLines
                ? "bg-sky-500/20 text-sky-300"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <WrapText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Wrap</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium text-slate-300 hover:text-white bg-slate-800/70 hover:bg-slate-700/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>

      {/* Code / Diagram Body */}
      {meta.isDiagram ? (
        <pre
          className={`p-4 overflow-x-auto text-[13px] leading-[1.7] font-mono bg-[#0d1117] ${
            wrapLines ? "whitespace-pre-wrap break-words" : "whitespace-pre"
          }`}
        >
          <code>
            {lines.map((line, idx) => (
              <div
                key={idx}
                className="px-1 -mx-1 rounded hover:bg-white/[0.03] transition-colors"
              >
                {renderDiagramLine(line)}
              </div>
            ))}
          </code>
        </pre>
      ) : (
        <Highlight
          prism={Prism}
          theme={DARK_IDE_THEME}
          code={normalized}
          language={meta.prismLang}
        >
          {({ tokens, getLineProps, getTokenProps }) => (
            <pre
              className={`py-3.5 px-3 overflow-x-auto text-[13px] leading-[1.7] font-mono bg-[#0d1117] ${
                wrapLines ? "whitespace-pre-wrap break-words" : "whitespace-pre"
              }`}
            >
              <code>
                {tokens.map((line, i) => {
                  const lineProps = getLineProps({ line });
                  return (
                    <div
                      key={i}
                      {...lineProps}
                      className={`flex items-start px-1.5 rounded hover:bg-white/[0.035] transition-colors ${
                        lineProps.className || ""
                      }`}
                    >
                      {shouldShowLineNumbers && (
                        <span
                          aria-hidden="true"
                          className="select-none w-8 pr-3 text-right text-[11px] leading-[1.95] text-slate-600 tabular-nums shrink-0"
                        >
                          {i + 1}
                        </span>
                      )}
                      <span className="flex-1 min-w-0">
                        {line.length === 1 && line[0].empty ? (
                          "\n"
                        ) : (
                          line.map((token, key) => (
                            <span key={key} {...getTokenProps({ token })} />
                          ))
                        )}
                      </span>
                    </div>
                  );
                })}
              </code>
            </pre>
          )}
        </Highlight>
      )}
    </div>
  );
}

export interface CodeTabItem {
  label: string;
  language: string;
  title?: string;
  variant?: "default" | "anti-pattern" | "production";
  snippet: string;
}

export function CodeTabs({
  tabs,
  className = "",
}: {
  tabs: CodeTabItem[];
  className?: string;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  if (!tabs.length) return null;
  const safeIdx = activeIdx < tabs.length ? activeIdx : 0;
  const current = tabs[safeIdx];

  return (
    <div className={`my-3 space-y-1.5 ${className}`}>
      <div
        role="tablist"
        aria-label="Code example variants"
        className="flex flex-wrap items-center gap-1.5"
      >
        {tabs.map((tab, idx) => {
          const isActive = idx === safeIdx;
          const variant = tab.variant || "default";
          let activeCls =
            "bg-slate-900 dark:bg-sky-500/20 text-white dark:text-sky-200 border-slate-900 dark:border-sky-500/60";
          let idleCls =
            "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400";

          if (variant === "anti-pattern") {
            activeCls =
              "bg-rose-600 dark:bg-rose-500/25 text-white dark:text-rose-200 border-rose-700 dark:border-rose-500/60";
            idleCls =
              "bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900 hover:border-rose-400";
          } else if (variant === "production") {
            activeCls =
              "bg-emerald-600 dark:bg-emerald-500/25 text-white dark:text-emerald-200 border-emerald-700 dark:border-emerald-500/60";
            idleCls =
              "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900 hover:border-emerald-400";
          }

          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIdx(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition cursor-pointer ${
                isActive ? activeCls : idleCls
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <CodeBlock
        code={current.snippet}
        language={current.language}
        title={current.title}
        className="!my-0"
      />
    </div>
  );
}
