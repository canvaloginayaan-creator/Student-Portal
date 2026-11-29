import React, { useEffect, useState } from 'react';
import {
  HelpCircle,
  Plus,
  X,
  Trash2,
  Award,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  createQuizWithQuestions,
  fetchAllQuizAttempts,
  fetchQuizQuestions,
  fetchQuizzes,
} from '../../lib/portalApi';
import type { Quiz, QuizAttempt, QuizQuestion } from '../../types/portal';

interface DraftQuestion {
  question_text: string;
  options: [string, string, string, string];
  correct_index: number;
  marks: number;
  explanation: string;
}

export function FacultyQuizzesPage() {
  const { faculty, batches, showToast } = usePortal();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState<string>('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  // Create Quiz Builder Modal
  const [showBuilder, setShowBuilder] = useState(false);
  const [saving, setSaving] = useState(false);
  const [quizMeta, setQuizMeta] = useState({
    batch_id: '',
    code_label: 'Q3',
    title: '',
    description: '',
    duration_minutes: 15,
    closes_at: '2026-12-30T23:59',
  });
  const [draftQuestions, setDraftQuestions] = useState<DraftQuestion[]>([
    {
      question_text: '',
      options: ['', '', '', ''],
      correct_index: 0,
      marks: 2,
      explanation: '',
    },
  ]);

  const loadQuizzes = async () => {
    setLoading(true);
    try {
      const qList = await fetchQuizzes();
      setQuizzes(qList);
      const firstId = selectedQuizId || qList[0]?.id || '';
      setSelectedQuizId(firstId);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuizzes();
  }, []);

  useEffect(() => {
    if (!selectedQuizId) return;
    Promise.all([
      fetchQuizQuestions(selectedQuizId),
      fetchAllQuizAttempts(selectedQuizId),
    ])
      .then(([qs, atts]) => {
        setQuestions(qs);
        setAttempts(atts);
      })
      .catch(() => {});
  }, [selectedQuizId]);

  const addDraftQuestion = () => {
    setDraftQuestions((prev) => [
      ...prev,
      {
        question_text: '',
        options: ['', '', '', ''],
        correct_index: 0,
        marks: 2,
        explanation: '',
      },
    ]);
  };

  const removeDraftQuestion = (idx: number) => {
    if (draftQuestions.length <= 1) return;
    setDraftQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handlePublishQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetBatch =
      quizMeta.batch_id || batches.find((b) => b.is_active)?.id || batches[0]?.id;
    if (!targetBatch || !quizMeta.title.trim()) return;

    const validQuestions = draftQuestions.filter(
      (q) => q.question_text.trim() && q.options.every((o) => o.trim() !== '')
    );
    if (validQuestions.length === 0) {
      showToast('Please complete at least 1 question with all 4 options.', 'error');
      return;
    }

    const totalMarks = validQuestions.reduce((s, q) => s + (Number(q.marks) || 1), 0);
    setSaving(true);
    try {
      const created = await createQuizWithQuestions(
        {
          batch_id: targetBatch,
          code_label: quizMeta.code_label || `Q${quizzes.length + 1}`,
          title: quizMeta.title.trim(),
          description: quizMeta.description.trim(),
          total_marks: totalMarks,
          duration_minutes: Number(quizMeta.duration_minutes) || 15,
          opens_at: new Date().toISOString(),
          closes_at: new Date(quizMeta.closes_at).toISOString(),
          is_published: true,
          created_by: faculty?.id || null,
        },
        validQuestions.map((q, idx) => ({
          sort_order: idx + 1,
          question_text: q.question_text.trim(),
          options: q.options.map((o) => o.trim()),
          correct_index: q.correct_index,
          marks: Number(q.marks) || 1,
          explanation: q.explanation.trim() || null,
        })),
        true
      );
      setQuizzes((prev) => [created, ...prev]);
      setSelectedQuizId(created.id);
      setShowBuilder(false);
      setQuizMeta({ ...quizMeta, title: '', description: '' });
      setDraftQuestions([
        {
          question_text: '',
          options: ['', '', '', ''],
          correct_index: 0,
          marks: 2,
          explanation: '',
        },
      ]);
      showToast(`Published quiz "${created.title}" (${totalMarks} marks)!`);
    } catch {
      showToast('Could not publish quiz', 'error');
    } finally {
      setSaving(false);
    }
  };

  const activeQuiz = quizzes.find((q) => q.id === selectedQuizId) || quizzes[0] || null;
  const avgPct =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((s, a) => s + Number(a.percentage), 0) / attempts.length
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-md">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">
              Quizzes &amp; Question Builder
            </h1>
            <p className="text-xs text-portal-muted">
              Create auto-graded MCQ quizzes and inspect student attempts
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowBuilder(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Upload New Quiz
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
          Loading quizzes...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Quiz Selector */}
          <div className="lg:col-span-4 space-y-2.5">
            {quizzes.map((qz) => {
              const isSelected = activeQuiz?.id === qz.id;
              const isOpen = new Date(qz.closes_at).getTime() > Date.now();
              return (
                <button
                  key={qz.id}
                  type="button"
                  onClick={() => setSelectedQuizId(qz.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-indigo-500 bg-portal-accentSoft ring-1 ring-indigo-500/40'
                      : 'border-portal-border bg-portal-card hover:bg-portal-cardHover'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                    <span className="text-cyan-400">
                      {qz.code_label} · {qz.duration_minutes} mins
                    </span>
                    <span className={isOpen ? 'text-emerald-400' : 'text-portal-faint'}>
                      {isOpen ? 'Open' : 'Closed'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-portal-text">{qz.title}</p>
                  <p className="mt-1 text-[11px] text-portal-muted">
                    {qz.total_marks} marks · Closes{' '}
                    {new Date(qz.closes_at).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                    })}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Quiz Analytics & Questions */}
          <div className="lg:col-span-8 space-y-5">
            {activeQuiz && (
              <>
                <div className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-portal-text">
                        {activeQuiz.title}
                      </h2>
                      <p className="text-xs text-portal-muted mt-0.5">
                        {questions.length} questions · {activeQuiz.total_marks} total marks ·{' '}
                        {activeQuiz.duration_minutes} minutes
                      </p>
                    </div>

                    <div className="flex gap-3 text-xs">
                      <div className="rounded-xl border border-portal-border bg-portal-bg px-4 py-2 text-center">
                        <p className="text-base font-extrabold text-indigo-400">
                          {attempts.length}
                        </p>
                        <p className="text-[10px] text-portal-muted">Attempts</p>
                      </div>
                      <div className="rounded-xl border border-portal-border bg-portal-bg px-4 py-2 text-center">
                        <p className="text-base font-extrabold text-emerald-400">
                          {avgPct}%
                        </p>
                        <p className="text-[10px] text-portal-muted">Class Avg</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Student Attempts Table */}
                <div className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-3">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-portal-text">
                    <Users className="h-4 w-4 text-indigo-400" /> Student Attempts (
                    {attempts.length})
                  </h3>

                  {attempts.length === 0 ? (
                    <p className="text-xs text-portal-muted py-4">
                      No students have attempted this quiz yet.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {attempts.map((att) => (
                        <div
                          key={att.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-portal-border bg-portal-bg/60 px-4 py-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-portal-text">
                              {att.student?.full_name || 'Student'}{' '}
                              <span className="font-mono text-indigo-400">
                                #{att.student?.student_id || '—'}
                              </span>
                            </p>
                            <p className="text-[11px] text-portal-faint">
                              {att.correct_count} correct · {att.wrong_count} wrong ·{' '}
                              {new Date(att.submitted_at).toLocaleString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true,
                              })}
                            </p>
                          </div>

                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 font-bold text-emerald-400">
                            <Award className="h-3.5 w-3.5" /> {att.score}/{att.total_marks} (
                            {Math.round(Number(att.percentage))}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Question Bank Preview */}
                <div className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-3">
                  <h3 className="text-sm font-bold text-portal-text">
                    Quiz Questions ({questions.length})
                  </h3>
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-portal-border bg-portal-bg/50 p-3.5 text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between font-bold text-portal-text">
                          <span>
                            Q{idx + 1}. {q.question_text}
                          </span>
                          <span className="font-mono text-[11px] text-indigo-400">
                            {q.marks}m
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                          {q.options.map((opt, oi) => (
                            <div
                              key={oi}
                              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 ${
                                oi === Number(q.correct_index)
                                  ? 'bg-emerald-500/15 text-emerald-400 font-semibold'
                                  : 'text-portal-muted'
                              }`}
                            >
                              {oi === Number(q.correct_index) && (
                                <CheckCircle2 className="h-3 w-3 shrink-0" />
                              )}
                              <span>
                                {String.fromCharCode(65 + oi)}. {opt}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Create Quiz Builder Modal */}
      {showBuilder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-3xl rounded-2xl border border-portal-border bg-portal-card p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-portal-text">
                Create &amp; Publish Class Quiz
              </h2>
              <button
                type="button"
                onClick={() => setShowBuilder(false)}
                className="rounded-lg p-1 text-portal-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePublishQuiz} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Quiz Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={quizMeta.title}
                    onChange={(e) =>
                      setQuizMeta({ ...quizMeta, title: e.target.value })
                    }
                    placeholder="e.g. React Hooks & Component Lifecycle Quiz"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Duration (mins)
                  </label>
                  <input
                    type="number"
                    min={5}
                    value={quizMeta.duration_minutes}
                    onChange={(e) =>
                      setQuizMeta({
                        ...quizMeta,
                        duration_minutes: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 font-mono text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Closes At
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={quizMeta.closes_at}
                    onChange={(e) =>
                      setQuizMeta({ ...quizMeta, closes_at: e.target.value })
                    }
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-2.5 py-2 text-portal-text"
                  />
                </div>
              </div>

              <div className="space-y-3 border-t border-portal-border pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-portal-text">
                    Multiple-Choice Questions ({draftQuestions.length})
                  </h3>
                  <button
                    type="button"
                    onClick={addDraftQuestion}
                    className="inline-flex items-center gap-1 rounded-lg bg-portal-accentSoft px-3 py-1.5 font-bold text-indigo-400 hover:bg-indigo-500/25"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Question
                  </button>
                </div>

                {draftQuestions.map((dq, qIdx) => (
                  <div
                    key={qIdx}
                    className="rounded-2xl border border-portal-border bg-portal-bg/60 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-indigo-400">
                        Question {qIdx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="text-portal-muted">Marks:</label>
                        <input
                          type="number"
                          min={1}
                          value={dq.marks}
                          onChange={(e) => {
                            const next = [...draftQuestions];
                            next[qIdx].marks = Number(e.target.value);
                            setDraftQuestions(next);
                          }}
                          className="w-16 rounded-lg border border-portal-border bg-portal-card px-2 py-1 font-mono text-portal-text"
                        />
                        {draftQuestions.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeDraftQuestion(qIdx)}
                            className="text-rose-400 hover:text-rose-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <input
                      type="text"
                      required
                      value={dq.question_text}
                      onChange={(e) => {
                        const next = [...draftQuestions];
                        next[qIdx].question_text = e.target.value;
                        setDraftQuestions(next);
                      }}
                      placeholder="Enter question prompt..."
                      className="w-full rounded-xl border border-portal-border bg-portal-card px-3.5 py-2 text-portal-text"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {dq.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct-${qIdx}`}
                            checked={dq.correct_index === oIdx}
                            onChange={() => {
                              const next = [...draftQuestions];
                              next[qIdx].correct_index = oIdx;
                              setDraftQuestions(next);
                            }}
                            title="Mark as correct option"
                          />
                          <input
                            type="text"
                            required
                            value={opt}
                            onChange={(e) => {
                              const next = [...draftQuestions];
                              const opts = [...next[qIdx].options] as [
                                string,
                                string,
                                string,
                                string
                              ];
                              opts[oIdx] = e.target.value;
                              next[qIdx].options = opts;
                              setDraftQuestions(next);
                            }}
                            placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                            className="flex-1 rounded-xl border border-portal-border bg-portal-card px-3 py-1.5 text-portal-text"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBuilder(false)}
                  className="rounded-xl border border-portal-border px-4 py-2 font-semibold text-portal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-6 py-2 font-bold text-white hover:brightness-110"
                >
                  {saving ? 'Publishing Quiz...' : 'Publish Quiz to Classroom'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
