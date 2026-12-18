import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface Block {
  type: "code" | "text";
  language?: string;
  content: string;
}

function parseBlocks(raw: string): Block[] {
  const blocks: Block[] = [];
  const regex = /```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      blocks.push({
        type: "text",
        content: raw.slice(lastIndex, match.index),
      });
    }
    blocks.push({
      type: "code",
      language: match[1] || "code",
      content: match[2].replace(/\n$/, ""),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    blocks.push({
      type: "text",
      content: raw.slice(lastIndex),
    });
  }

  return blocks;
}

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-emerald-300 font-mono text-[0.85em] border border-slate-200/80 dark:border-slate-700"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong
          key={idx}
          className="font-semibold text-slate-900 dark:text-white"
        >
          {token.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

function CodeBlock({ language, content }: { language: string; content: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="my-3 rounded-xl border-2 border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-1.5 border-b border-slate-800 bg-slate-900/90 text-xs text-slate-400">
        <span className="font-mono">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-xs leading-relaxed font-mono">
        <code>{content}</code>
      </pre>
    </div>
  );
}

export function RichMessage({ content }: { content: string }) {
  const blocks = parseBlocks(content);

  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
      {blocks.map((block, blockIdx) => {
        if (block.type === "code") {
          return (
            <CodeBlock
              key={blockIdx}
              language={block.language || "code"}
              content={block.content}
            />
          );
        }

        const paragraphs = block.content
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);

        return (
          <React.Fragment key={blockIdx}>
            {paragraphs.map((para, pIdx) => {
              const lines = para.split("\n").map((l) => l.trim());
              const isBulletList = lines.every(
                (l) =>
                  l.startsWith("- ") || l.startsWith("* ") || /^\d+\.\s/.test(l)
              );

              if (isBulletList) {
                return (
                  <ul
                    key={pIdx}
                    className="space-y-1.5 pl-4 list-disc marker:text-slate-400 dark:marker:text-slate-500"
                  >
                    {lines.map((line, lIdx) => (
                      <li key={lIdx} className="pl-1">
                        {renderInline(line.replace(/^([-*]|\d+\.)\s+/, ""))}
                      </li>
                    ))}
                  </ul>
                );
              }

              return (
                <p key={pIdx} className="whitespace-pre-line">
                  {renderInline(para)}
                </p>
              );
            })}
          </React.Fragment>
        );
      })}
    </div>
  );
}
