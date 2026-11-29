import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, X, Layers } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { fetchStudyGuides, upsertStudyGuide } from '../../lib/portalApi';
import type { StudyGuide } from '../../types/portal';

export function FacultyStudyGuidesPage() {
  const { faculty, batches, showToast } = usePortal();
  const [guides, setGuides] = useState<StudyGuide[]>([]);
  const [showNewGuide, setShowNewGuide] = useState(false);
  const [topicModalGuide, setTopicModalGuide] = useState<StudyGuide | null>(null);

  const [guideForm, setGuideForm] = useState({
    category: 'FULL-STACK ENGINEERING',
    title: '',
    subtitle: '',
    tags: '#nextjs, #supabase, #typescript',
  });

  const [topicForm, setTopicForm] = useState({
    title: '',
    duration: '20 min',
    summary: '',
    code: '',
    checkQ: '',
    optA: '',
    optB: '',
    optC: '',
    checkAnswer: 0,
  });

  useEffect(() => {
    fetchStudyGuides().then(setGuides);
  }, []);

  const handleCreateGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await upsertStudyGuide({
        batch_id: batches.find((b) => b.is_active)?.id || null,
        order_num: guides.length + 1,
        category: guideForm.category,
        title: guideForm.title,
        subtitle: guideForm.subtitle,
        tags: guideForm.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        topics: [],
        created_by: faculty?.id || null,
      });
      setGuides((prev) => [...prev, created]);
      setShowNewGuide(false);
      setGuideForm({ ...guideForm, title: '', subtitle: '' });
      showToast('Study guide published!');
    } catch {
      showToast('Failed to save study guide', 'error');
    }
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicModalGuide) return;
    const nextNum = String((topicModalGuide.topics?.length || 0) + 1).padStart(2, '0');
    const updatedTopics = [
      ...(topicModalGuide.topics || []),
      {
        id: `t-${Date.now()}`,
        number: nextNum,
        title: topicForm.title.trim(),
        duration: topicForm.duration,
        summary: topicForm.summary.trim(),
        code: topicForm.code.trim() || undefined,
        checkQ: topicForm.checkQ.trim() || undefined,
        checkOptions: topicForm.checkQ.trim()
          ? [topicForm.optA, topicForm.optB, topicForm.optC].filter(Boolean)
          : undefined,
        checkAnswer: topicForm.checkAnswer,
      },
    ];
    try {
      const saved = await upsertStudyGuide({
        ...topicModalGuide,
        topics: updatedTopics,
      });
      setGuides((prev) => prev.map((g) => (g.id === saved.id ? saved : g)));
      setTopicModalGuide(null);
      setTopicForm({
        title: '',
        duration: '20 min',
        summary: '',
        code: '',
        checkQ: '',
        optA: '',
        optB: '',
        optC: '',
        checkAnswer: 0,
      });
      showToast('New topic added to Study Guide!');
    } catch {
      showToast('Failed to add topic', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-amber-500 text-white shadow-md">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">
              Study Guides Curriculum
            </h1>
            <p className="text-xs text-portal-muted">
              Publish structured study guides, code examples &amp; self-check questions
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowNewGuide(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> New Study Guide
        </button>
      </div>

      <div className="space-y-4">
        {guides.map((g) => (
          <div
            key={g.id}
            className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                  {g.category}
                </span>
                <h2 className="mt-1 text-lg font-bold text-portal-text">{g.title}</h2>
                <p className="mt-1 text-xs text-portal-muted">{g.subtitle}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-portal-faint">
                  <span className="inline-flex items-center gap-1 font-semibold text-indigo-400">
                    <Layers className="h-3.5 w-3.5" /> {g.topics?.length || 0} topics
                  </span>
                  {(g.tags || []).map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-portal-border bg-portal-bg px-2 py-0.5 font-mono text-[10px]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setTopicModalGuide(g)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-portal-accentSoft px-3.5 py-2 text-xs font-bold text-indigo-400 hover:bg-indigo-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Add Topic
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* New Study Guide Modal */}
      {showNewGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-portal-border bg-portal-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-portal-text">
                Create Study Guide
              </h2>
              <button
                type="button"
                onClick={() => setShowNewGuide(false)}
                className="rounded-lg p-1 text-portal-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateGuide} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-portal-muted">Category</label>
                <input
                  type="text"
                  required
                  value={guideForm.category}
                  onChange={(e) =>
                    setGuideForm({ ...guideForm, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-portal-muted">Title *</label>
                <input
                  type="text"
                  required
                  value={guideForm.title}
                  onChange={(e) => setGuideForm({ ...guideForm, title: e.target.value })}
                  placeholder="Backend APIs & PostgreSQL — Study Guide"
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-portal-muted">
                  Subtitle / Summary *
                </label>
                <textarea
                  rows={2}
                  required
                  value={guideForm.subtitle}
                  onChange={(e) =>
                    setGuideForm({ ...guideForm, subtitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-portal-muted">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={guideForm.tags}
                  onChange={(e) => setGuideForm({ ...guideForm, tags: e.target.value })}
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 font-mono text-portal-text"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewGuide(false)}
                  className="rounded-xl border border-portal-border px-4 py-2 font-semibold text-portal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white"
                >
                  Create Guide
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Topic Modal */}
      {topicModalGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-portal-border bg-portal-card p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-portal-text">
                Add Topic to {topicModalGuide.title}
              </h2>
              <button
                type="button"
                onClick={() => setTopicModalGuide(null)}
                className="rounded-lg p-1 text-portal-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddTopic} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Topic Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={topicForm.title}
                    onChange={(e) =>
                      setTopicForm({ ...topicForm, title: e.target.value })
                    }
                    placeholder="Server State & Caching Patterns"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Read Time
                  </label>
                  <input
                    type="text"
                    value={topicForm.duration}
                    onChange={(e) =>
                      setTopicForm({ ...topicForm, duration: e.target.value })
                    }
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-portal-muted">
                  Lesson Notes *
                </label>
                <textarea
                  rows={3}
                  required
                  value={topicForm.summary}
                  onChange={(e) =>
                    setTopicForm({ ...topicForm, summary: e.target.value })
                  }
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-portal-muted">
                  Code Snippet (Optional)
                </label>
                <textarea
                  rows={2}
                  value={topicForm.code}
                  onChange={(e) => setTopicForm({ ...topicForm, code: e.target.value })}
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 font-mono text-portal-text"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTopicModalGuide(null)}
                  className="rounded-xl border border-portal-border px-4 py-2 font-semibold text-portal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white"
                >
                  Save Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
