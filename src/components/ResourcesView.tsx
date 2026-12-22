import { useMemo, useState } from "react";
import { CodeBlock } from "./CodeBlock";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Globe,
  Sparkles,
} from "lucide-react";
import { useProgress } from "../context/ProgressContext";
import {
  CHEAT_SHEETS,
  REFERENCE_WEBSITES,
  SEMINAL_WORKS,
  STUDY_GUIDES,
} from "../data/resources";
import type { StudyGuideArticle, TrackId } from "../types/interview";

type ResourceTab = "sites" | "works" | "cheatsheets" | "guides";
type PillarFilter = "all" | TrackId | "leadership";

interface ResourcesViewProps {
  onOpenQa: () => void;
}

const PILLAR_FILTERS: Array<{ id: PillarFilter; label: string }> = [
  { id: "all", label: "All Pillars" },
  { id: "java-spring", label: "☕ Java & Spring" },
  { id: "system-design", label: "🏛️ System Design" },
  { id: "ai-agents", label: "🤖 AI Agents" },
  { id: "ai-sdlc", label: "⚡ AI-SDLC" },
  { id: "fde", label: "🛰️ FDE" },
  { id: "leadership", label: "🧭 Staff+ Leadership" },
];

export function ResourcesView({ onOpenQa }: ResourcesViewProps) {
  const { progress, completeStudyGuide, sfx } = useProgress();
  const [tab, setTab] = useState<ResourceTab>("sites");
  const [pillarFilter, setPillarFilter] = useState<PillarFilter>("all");
  const [selectedGuide, setSelectedGuide] = useState<StudyGuideArticle | null>(
    null
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const filteredSites = useMemo(() => {
    if (pillarFilter === "all") return REFERENCE_WEBSITES;
    return REFERENCE_WEBSITES.filter((s) => s.pillar === pillarFilter);
  }, [pillarFilter]);

  const filteredWorks = useMemo(() => {
    if (pillarFilter === "all") return SEMINAL_WORKS;
    return SEMINAL_WORKS.filter((w) => w.pillar === pillarFilter);
  }, [pillarFilter]);

  const openGuide = (guide: StudyGuideArticle) => {
    sfx("click");
    setSelectedGuide(guide);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const handleSubmitGuideQuiz = (guide: StudyGuideArticle) => {
    setQuizSubmitted(true);
    const correct = guide.quiz.filter(
      (q) => quizAnswers[q.id] === q.correctIndex
    ).length;
    if (correct === guide.quiz.length) {
      sfx("victory");
      completeStudyGuide(guide.id, 40, guide.linkedQuestionIds);
    } else {
      sfx("correct");
      completeStudyGuide(guide.id, 20, guide.linkedQuestionIds);
    }
  };

  return (
    <div className="space-y-6">
      {/* Dark Gradient Hero (modeled on learn-english LibraryView) */}
      <div className="card-surface p-5 sm:p-6 bg-gradient-to-r from-slate-900 to-indigo-950 text-white border-slate-800">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-1 rounded-full mb-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          Curated from Baeldung • Vlad Mihalcea • DDIA • Hello Interview •
          Anthropic • MCP • Martin Fowler • DORA • StaffEng • Palantir • a16z
        </div>
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
          Senior / Staff / Principal Reference Library
        </h1>
        <p className="text-sm text-slate-300 mt-1 max-w-2xl">
          The most authoritative websites, seminal engineering papers &amp;
          books, high-yield architecture cheat sheets, and executive playbooks
          across Java/Spring Boot, System Design, AI Agents, AI-SDLC, and FDE.
        </p>
      </div>

      {/* 4 Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: "sites" as const,
            label: "🌐 Authoritative Sites",
            count: REFERENCE_WEBSITES.length,
          },
          {
            id: "works" as const,
            label: "📚 Seminal Papers & Books",
            count: SEMINAL_WORKS.length,
          },
          {
            id: "cheatsheets" as const,
            label: "📐 Staff+ Cheat Sheets",
            count: CHEAT_SHEETS.length,
          },
          {
            id: "guides" as const,
            label: "📰 Interview Playbooks",
            count: STUDY_GUIDES.length,
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              sfx("click");
              setSelectedGuide(null);
              setTab(item.id);
            }}
            className={`px-4 py-2.5 rounded-xl text-sm font-extrabold border-2 transition-all flex items-center gap-2 cursor-pointer ${
              tab === item.id
                ? "bg-emerald-500 border-emerald-700 text-white btn-3d"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400"
            }`}
          >
            <span>{item.label}</span>
            <span className="text-xs px-1.5 py-0.5 rounded-md bg-black/10 dark:bg-white/10">
              {item.count}
            </span>
          </button>
        ))}
      </div>

      {/* Pillar Filter Pills for Sites & Works */}
      {(tab === "sites" || tab === "works") && (
        <div className="flex flex-wrap gap-1.5">
          {PILLAR_FILTERS.map((pf) => {
            const active = pillarFilter === pf.id;
            return (
              <button
                key={pf.id}
                type="button"
                onClick={() => {
                  sfx("click");
                  setPillarFilter(pf.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white border-slate-900 dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400"
                }`}
              >
                {pf.label}
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 1: AUTHORITATIVE WEBSITES */}
      {tab === "sites" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 text-sm text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
            <Globe className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
            <div>
              Every Caliber journey, lesson, and Staff/Principal Q&amp;A is
              synthesized from these industry-standard engineering sources.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSites.map((res) => (
              <a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="card-surface p-5 hover:border-emerald-500 transition-all flex flex-col justify-between gap-3 group"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{res.emoji}</span>
                      <div>
                        <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                          {res.name}
                        </h3>
                        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-2">
                          <span>{res.category}</span>
                          <span>•</span>
                          <span className="text-indigo-600 dark:text-indigo-400">
                            {res.tierRange}
                          </span>
                        </div>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 shrink-0 mt-1" />
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {res.bestFor}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-extrabold text-slate-700 dark:text-slate-200">
                    Must-Read Focus:{" "}
                  </span>
                  {res.signatureSeries}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: SEMINAL PAPERS & BOOKS */}
      {tab === "works" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWorks.map((work) => (
            <div
              key={work.id}
              className="card-surface p-5 flex flex-col justify-between gap-3.5"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{work.emoji}</span>
                    <div>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px] font-extrabold uppercase">
                        {work.kind}
                      </span>
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white mt-1 leading-snug">
                        {work.title}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {work.author}
                      </p>
                    </div>
                  </div>
                  <a
                    href={work.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 shrink-0"
                    aria-label={`Open ${work.title}`}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {work.whyStaffInterviewersCare}
                </p>

                <ul className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {work.keyTakeaways.map((t, i) => (
                    <li
                      key={i}
                      className="text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: STAFF+ CHEAT SHEETS (modeled on learn-english Grammar Guide) */}
      {tab === "cheatsheets" && (
        <div className="space-y-4">
          {CHEAT_SHEETS.map((sheet) => (
            <div key={sheet.id} className="card-surface p-5 sm:p-6 space-y-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-lg bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 text-xs font-extrabold">
                  {sheet.tierLabel} • {sheet.source}
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1.5">
                  {sheet.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {sheet.summary}
                </p>
              </div>

              <CodeBlock
                language="architecture"
                title={sheet.title}
                code={sheet.formulaBlock}
                className="my-0"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sheet.highlights.map((h, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 border border-slate-200 dark:border-slate-700 space-y-1"
                  >
                    <div className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 uppercase">
                      {h.label}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {h.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 p-4 space-y-2">
                <div className="text-xs font-extrabold text-rose-700 dark:text-rose-300 flex items-center gap-1.5 uppercase">
                  <AlertTriangle className="w-4 h-4" />
                  Common Senior Trap vs. Principal Framing:
                </div>
                <div className="space-y-1 text-sm">
                  <p className="text-rose-700 dark:text-rose-300 font-bold">
                    ✗ {sheet.commonMistake.seniorTrap}
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-300 font-extrabold">
                    ✓ {sheet.commonMistake.principalFraming}
                  </p>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {sheet.commonMistake.why}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: INTERVIEW PLAYBOOK STUDY GUIDES */}
      {tab === "guides" && !selectedGuide && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STUDY_GUIDES.map((guide) => {
            const done = progress.completedGuideIds.includes(guide.id);
            return (
              <div
                key={guide.id}
                onClick={() => openGuide(guide)}
                className="card-surface p-5 cursor-pointer hover:border-emerald-500 transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
                      {guide.tierLabel} • {guide.readMinutes} min read
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        Completed
                      </span>
                    )}
                  </div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white leading-snug">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                    {guide.subtitle}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400">
                  <span>{guide.source}</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    Read &amp; Quiz (+40 XP) →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "guides" && selectedGuide && (
        <div className="card-surface p-6 sm:p-8 space-y-6 animate-pop">
          <button
            type="button"
            onClick={() => setSelectedGuide(null)}
            className="text-sm font-extrabold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            ← Back to Playbooks
          </button>

          <div>
            <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">
              {selectedGuide.tierLabel} • {selectedGuide.source}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
              {selectedGuide.title}
            </h2>
          </div>

          <div className="space-y-4 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-200">
            <p className="font-semibold text-slate-900 dark:text-white">
              {selectedGuide.intro}
            </p>
            {selectedGuide.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {/* Quick Check */}
          <div className="space-y-4 pt-4 border-t-2 border-slate-100 dark:border-slate-800">
            <h4 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-500" />
              Playbook Verification Check (+40 XP &amp; Add Related Q&amp;As to
              SRS)
            </h4>
            {selectedGuide.quiz.map((q, qIdx) => (
              <div key={q.id} className="space-y-2.5">
                <p className="font-bold text-sm text-slate-800 dark:text-slate-100">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const picked = quizAnswers[q.id] === optIdx;
                    const isRight = optIdx === q.correctIndex;
                    let cls =
                      "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100";
                    if (quizSubmitted) {
                      if (isRight)
                        cls =
                          "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-700 dark:text-emerald-300";
                      else if (picked)
                        cls =
                          "bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-700 dark:text-rose-300";
                    } else if (picked) {
                      cls =
                        "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 text-indigo-700 dark:text-indigo-300";
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() =>
                          setQuizAnswers((prev) => ({
                            ...prev,
                            [q.id]: optIdx,
                          }))
                        }
                        className={`p-3 rounded-xl border-2 text-left text-xs sm:text-sm font-bold transition cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    👉 {q.explanation}
                  </p>
                )}
              </div>
            ))}

            {!quizSubmitted ? (
              <button
                type="button"
                disabled={
                  Object.keys(quizAnswers).length < selectedGuide.quiz.length
                }
                onClick={() => handleSubmitGuideQuiz(selectedGuide)}
                className="btn-3d px-6 py-3 rounded-xl bg-emerald-500 border-emerald-700 text-white font-extrabold text-sm disabled:opacity-40 cursor-pointer"
              >
                Submit &amp; Claim +40 XP
              </button>
            ) : (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold text-emerald-800 dark:text-emerald-200">
                  🎉 Playbook completed! Related Staff+ Q&amp;As synced to your
                  SRS Deck.
                </span>
                <button
                  type="button"
                  onClick={onOpenQa}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-extrabold cursor-pointer"
                >
                  Open SRS Deck →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
