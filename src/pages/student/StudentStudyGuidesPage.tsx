import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Layers,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  HelpCircle,
} from 'lucide-react';
import { fetchStudyGuides } from '../../lib/portalApi';
import type { StudyGuide, StudyGuideTopic } from '../../types/portal';

export function StudentStudyGuidesPage() {
  const [guides, setGuides] = useState<StudyGuide[]>([]);
  const [activeGuide, setActiveGuide] = useState<StudyGuide | null>(null);
  const [activeTopic, setActiveTopic] = useState<StudyGuideTopic | null>(null);
  const [checkChoice, setCheckChoice] = useState<number | null>(null);
  const [completedTopics, setCompletedTopics] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudyGuides()
      .then((list) => {
        setGuides(list);
      })
      .finally(() => setLoading(false));
  }, []);

  if (activeGuide) {
    const current = activeTopic || activeGuide.topics[0] || null;
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveGuide(null);
              setActiveTopic(null);
              setCheckChoice(null);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-portal-border bg-portal-card text-portal-muted hover:text-portal-text"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-400">
              {activeGuide.category}
            </span>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-portal-text">
              {activeGuide.title}
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Topics Sidebar */}
          <div className="lg:col-span-4 space-y-2 max-h-[70vh] overflow-y-auto pr-1">
            {activeGuide.topics.map((topic) => {
              const isSelected = current?.id === topic.id;
              const isDone = completedTopics[topic.id];
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => {
                    setActiveTopic(topic);
                    setCheckChoice(null);
                  }}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-portal-accentBorder bg-portal-accentSoft text-zinc-900 dark:text-white'
                      : 'border-portal-border bg-portal-card text-portal-text hover:bg-portal-cardHover'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-portal-bg font-mono text-xs font-bold text-portal-text">
                      {topic.number}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{topic.title}</p>
                      <span className="inline-flex items-center gap-1 text-[10px] text-portal-faint">
                        <Clock className="h-2.5 w-2.5" /> {topic.duration}
                      </span>
                    </div>
                  </div>
                  {isDone && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                </button>
              );
            })}
          </div>

          {/* Topic Reader & Self-Check */}
          <div className="lg:col-span-8">
            {current && (
              <div
                key={current.id}
                className="animate-step-enter rounded-2xl border border-portal-border bg-portal-card p-6 sm:p-8 space-y-6 shadow-portal"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-portal-accentSoft px-3 py-1 font-mono text-xs font-bold text-portal-text">
                    Topic {current.number} · {current.duration}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCompletedTopics((prev) => ({
                        ...prev,
                        [current.id]: !prev[current.id],
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      completedTopics[current.id]
                        ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                        : 'border border-portal-border bg-portal-bg text-portal-muted hover:text-portal-text'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {completedTopics[current.id] ? 'Completed' : 'Mark Complete'}
                  </button>
                </div>

                <div>
                  <h2 className="font-display text-xl font-bold text-portal-text">
                    {current.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-portal-muted">
                    {current.summary}
                  </p>
                </div>

                {current.code && (
                  <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#050505] p-4 font-mono text-xs text-zinc-100">
                    <pre>{current.code}</pre>
                  </div>
                )}

                {current.checkQ && current.checkOptions && (
                  <div className="rounded-2xl border border-portal-borderStrong bg-portal-accentSoft/40 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-portal-text">
                      <HelpCircle className="h-4 w-4" /> Self-Check Question
                    </div>
                    <p className="text-sm font-bold text-portal-text">{current.checkQ}</p>
                    <div className="space-y-2">
                      {current.checkOptions.map((opt, idx) => {
                        const selected = checkChoice === idx;
                        const isRight = idx === current.checkAnswer;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setCheckChoice(idx);
                              if (isRight) {
                                setCompletedTopics((prev) => ({
                                  ...prev,
                                  [current.id]: true,
                                }));
                              }
                            }}
                            className={`flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition ${
                              selected
                                ? isRight
                                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                                  : 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                                : 'border-portal-border bg-portal-card text-portal-text hover:border-portal-borderStrong'
                            }`}
                          >
                            <span>{opt}</span>
                            {selected && (
                              <span>{isRight ? '✓ Correct!' : 'Try another option'}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header (matches Screenshot 3) */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full badge-obsidian ">
          <BookOpen className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">Study Guides</h1>
          <p className="text-xs text-portal-muted">Read, then check what you&apos;ve learned</p>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
          Loading study guides...
        </div>
      ) : (
        <div className="space-y-4">
          {guides.map((guide, idx) => {
            const visibleTags = (guide.tags || []).slice(0, 3);
            const extraTags = Math.max(0, (guide.tags || []).length - 3);
            return (
              <button
                key={guide.id}
                type="button"
                onClick={() => setActiveGuide(guide)}
                className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-portal-border bg-portal-card p-6 text-left shadow-portal transition-all hover:border-portal-borderStrong hover:bg-portal-cardHover"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-portal-accentSoft font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {String(guide.order_num || idx + 1).padStart(2, '0')}
                  </div>

                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-amber-500 dark:text-amber-400">
                      <BookOpen className="h-3 w-3" /> {guide.category}
                    </span>
                    <h2 className="mt-1 text-base font-bold text-portal-text group-hover:text-portal-text transition-colors">
                      {guide.title}
                    </h2>
                    <p className="mt-1 text-xs text-portal-muted line-clamp-2">
                      {guide.subtitle}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-portal-muted">
                      <span className="inline-flex items-center gap-1 mr-1">
                        <Layers className="h-3.5 w-3.5 text-portal-faint" />
                        {guide.topics?.length || 0} topics
                      </span>
                      {visibleTags.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-portal-bg px-2 py-0.5 font-mono text-[10px] text-portal-muted border border-portal-border"
                        >
                          {t}
                        </span>
                      ))}
                      {extraTags > 0 && (
                        <span className="rounded-md bg-portal-bg px-2 py-0.5 font-mono text-[10px] text-portal-faint border border-portal-border">
                          +{extraTags}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <ChevronRight className="h-5 w-5 shrink-0 text-portal-faint group-hover:translate-x-1 transition-transform" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
