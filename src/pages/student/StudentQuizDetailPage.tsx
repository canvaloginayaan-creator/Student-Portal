import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  HelpCircle,
  CheckCircle2,
  XCircle,
  ChevronDown,
  Clock,
  Play,
  Send,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  fetchQuizQuestions,
  fetchQuizzes,
  fetchStudentQuizAttempts,
  submitQuizAttempt,
} from '../../lib/portalApi';
import type { Quiz, QuizAttempt, QuizQuestion } from '../../types/portal';

export function StudentQuizDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { student, showToast } = usePortal();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [loading, setLoading] = useState(true);

  // Quiz player state (when unattempted & open)
  const [started, setStarted] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(900);
  const [submitting, setSubmitting] = useState(false);

  // Review state (when attempted — matches Screenshot 18!)
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'correct'>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!student?.id || !id) return;
    setLoading(true);
    Promise.all([
      fetchQuizzes(),
      fetchQuizQuestions(id),
      fetchStudentQuizAttempts(student.id),
    ])
      .then(([allQuizzes, qList, myAttempts]) => {
        const found = allQuizzes.find((q) => q.id === id) || null;
        setQuiz(found);
        setQuestions(qList);
        const att = myAttempts.find((a) => a.quiz_id === id) || null;
        setAttempt(att);
        if (found) {
          setSecondsLeft((found.duration_minutes || 15) * 60);
        }
        // Auto-expand first wrong question for immediate visual clarity like Screenshot 18
        if (att && qList.length > 0) {
          const firstWrong = qList.find(
            (q) => Number(att.answers?.[q.id]) !== Number(q.correct_index)
          );
          if (firstWrong) {
            setExpandedIds({ [firstWrong.id]: true });
          }
        }
      })
      .finally(() => setLoading(false));
  }, [id, student?.id]);

  useEffect(() => {
    if (!started || attempt) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, attempt]);

  const handleSubmitQuiz = async () => {
    if (!student?.id || !quiz) return;
    setSubmitting(true);
    try {
      const saved = await submitQuizAttempt({
        quiz_id: quiz.id,
        student_id: student.id,
        answers: selectedAnswers,
        questions,
      });
      setAttempt(saved);
      setStarted(false);
      showToast(`Quiz submitted! You scored ${saved.score}/${saved.total_marks} (${saved.percentage}%).`);
    } catch {
      showToast('Failed to submit quiz. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
        Loading quiz...
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center">
        <p className="text-sm font-semibold">Quiz not found</p>
      </div>
    );
  }

  const toggleExpand = (qId: string) => {
    setExpandedIds((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  // =========================================================================
  // VIEW A: ATTEMPTED RESULT + QUESTION REVIEW (Matches Screenshot 18!)
  // =========================================================================
  if (attempt) {
    const pct = Math.round(Number(attempt.percentage));
    const reviewQuestions = questions.filter((q) => {
      const userAns = attempt.answers?.[q.id];
      const isCorrect = userAns !== undefined && Number(userAns) === Number(q.correct_index);
      if (reviewFilter === 'wrong') return !isCorrect;
      if (reviewFilter === 'correct') return isCorrect;
      return true;
    });

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/classroom/quizzes')}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-portal-border bg-portal-card text-portal-muted hover:text-portal-text"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-md">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">Quiz</h1>
            <p className="text-xs text-portal-muted">{quiz.title}</p>
          </div>
        </div>

        {/* Result Hero Card */}
        <div className="rounded-2xl border border-portal-border bg-portal-card p-7 text-center shadow-portal">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-portal-faint">
            Your Result
          </p>
          <p className="mt-2 text-5xl font-extrabold tracking-tight text-indigo-500 dark:text-indigo-400">
            {pct}%
          </p>

          <div className="mx-auto mt-4 h-2 max-w-xs overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400"
              style={{ width: `${Math.min(100, pct)}%` }}
            />
          </div>

          <p className="mt-3 text-xs font-semibold text-portal-text">
            {pct >= 80
              ? 'Excellent work! Keep it up.'
              : pct >= 60
              ? 'Good job! You passed the quiz.'
              : 'Review the explanations below to strengthen these concepts.'}
          </p>

          {/* 3 Stat Boxes: Correct | Wrong | Score */}
          <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-3 px-2">
              <p className="text-lg font-extrabold text-emerald-500 dark:text-emerald-400">
                {attempt.correct_count}
              </p>
              <p className="text-[11px] text-emerald-600/80 dark:text-emerald-300/80">Correct</p>
            </div>
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 py-3 px-2">
              <p className="text-lg font-extrabold text-rose-500 dark:text-rose-400">
                {attempt.wrong_count}
              </p>
              <p className="text-[11px] text-rose-600/80 dark:text-rose-300/80">Wrong</p>
            </div>
            <div className="rounded-xl border border-portal-border bg-portal-bg/60 py-3 px-2">
              <p className="text-lg font-extrabold text-portal-text">{attempt.score}</p>
              <p className="text-[11px] text-portal-muted">Score</p>
            </div>
          </div>

          <p className="mt-5 text-[11px] text-portal-faint">
            Submitted on{' '}
            {new Date(attempt.submitted_at).toLocaleString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            })}
          </p>
        </div>

        {/* Review Answers Accordion */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-portal-text">Review answers</h2>
            <div className="flex items-center gap-1.5">
              {(
                [
                  ['all', `All (${questions.length})`],
                  ['wrong', `Wrong (${attempt.wrong_count})`],
                  ['correct', `Correct (${attempt.correct_count})`],
                ] as ['all' | 'wrong' | 'correct', string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setReviewFilter(key)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    reviewFilter === key
                      ? 'bg-portal-elevated text-indigo-500 dark:text-indigo-300 ring-1 ring-portal-accentBorder'
                      : 'text-portal-muted hover:bg-portal-card'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {reviewQuestions.map((q) => {
              const qNumber = questions.findIndex((item) => item.id === q.id) + 1;
              const userIdx = attempt.answers?.[q.id];
              const isCorrect =
                userIdx !== undefined && Number(userIdx) === Number(q.correct_index);
              const isExpanded = Boolean(expandedIds[q.id]);

              return (
                <div
                  key={q.id}
                  className={`overflow-hidden rounded-2xl border border-portal-border ${
                    !isCorrect ? 'border-l-4 border-l-rose-500' : ''
                  } bg-portal-card`}
                >
                  <button
                    type="button"
                    onClick={() => toggleExpand(q.id)}
                    className="flex w-full items-center justify-between gap-4 p-4 text-left hover:bg-portal-cardHover"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-portal-bg font-mono text-xs font-bold text-portal-muted">
                        Q{qNumber}
                      </span>
                      <span className="text-sm font-semibold text-portal-text">
                        {q.question_text}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-400">
                          <XCircle className="h-3.5 w-3.5" /> Wrong
                        </span>
                      )}
                      <ChevronDown
                        className={`h-4 w-4 text-portal-faint transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-portal-border p-4 space-y-2.5 bg-portal-bg/40">
                      {q.options.map((opt, optIdx) => {
                        const letter = String.fromCharCode(65 + optIdx);
                        const isUserChoice = Number(userIdx) === optIdx;
                        const isRightChoice = Number(q.correct_index) === optIdx;

                        return (
                          <div
                            key={optIdx}
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                              isRightChoice
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400 font-semibold'
                                : isUserChoice && !isRightChoice
                                ? 'border-rose-500/40 bg-rose-500/10 text-rose-400 font-semibold'
                                : 'border-portal-border bg-portal-card text-portal-muted'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-current/30 font-mono text-[11px]">
                                {letter}
                              </span>
                              <span>{opt}</span>
                            </div>

                            {isRightChoice && (
                              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                ✓ Correct answer
                              </span>
                            )}
                            {isUserChoice && !isRightChoice && (
                              <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-300">
                                Your answer
                              </span>
                            )}
                          </div>
                        );
                      })}

                      {q.explanation && (
                        <p className="pt-1 text-xs text-portal-muted">
                          <strong className="text-portal-text">Explanation:</strong>{' '}
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW B: INTERACTIVE QUIZ PLAYER (When Open & Not Yet Attempted!)
  // =========================================================================
  const isClosed = new Date(quiz.closes_at).getTime() < Date.now();
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/classroom/quizzes')}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-portal-border bg-portal-card text-portal-muted hover:text-portal-text"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-portal-text">
              {quiz.title}
            </h1>
            <p className="text-xs text-portal-muted">
              {questions.length} questions · {quiz.total_marks} marks · {quiz.duration_minutes} mins
            </p>
          </div>
        </div>

        {started && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-3.5 py-2 font-mono text-sm font-bold text-indigo-300">
            <Clock className="h-4 w-4 animate-pulse" />
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>
        )}
      </div>

      {!started ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-8 text-center shadow-portal space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-portal-accentSoft text-indigo-400">
            <HelpCircle className="h-7 w-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-portal-text">{quiz.title}</h2>
          <p className="mx-auto max-w-lg text-sm text-portal-muted">
            {quiz.description ||
              'Answer every multiple-choice question carefully before submitting. Your score will be calculated immediately.'}
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-xs text-portal-muted pt-1">
            <span className="rounded-lg border border-portal-border bg-portal-bg px-3 py-1.5">
              Questions: <strong className="text-portal-text">{questions.length}</strong>
            </span>
            <span className="rounded-lg border border-portal-border bg-portal-bg px-3 py-1.5">
              Total Marks: <strong className="text-portal-text">{quiz.total_marks}</strong>
            </span>
            <span className="rounded-lg border border-portal-border bg-portal-bg px-3 py-1.5">
              Time Limit: <strong className="text-portal-text">{quiz.duration_minutes} min</strong>
            </span>
          </div>

          {isClosed ? (
            <p className="text-xs font-semibold text-rose-400 pt-2">
              This quiz has closed and can no longer be attempted.
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setStarted(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500"
            >
              <Play className="h-4 w-4" /> Start Quiz Attempt
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center justify-between rounded-xl border border-portal-border bg-portal-card px-4 py-3 text-xs">
            <span className="font-semibold text-portal-muted">
              Progress: {answeredCount} of {questions.length} answered
            </span>
            <div className="h-2 w-40 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <div
                className="h-full bg-indigo-500 transition-all"
                style={{
                  width: `${questions.length ? (answeredCount / questions.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          {questions.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-2xl border border-portal-border bg-portal-card p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-portal-accentSoft font-mono text-xs font-bold text-indigo-400">
                    Q{idx + 1}
                  </span>
                  <p className="text-sm font-bold text-portal-text pt-0.5">{q.question_text}</p>
                </div>
                <span className="shrink-0 text-[11px] font-mono text-portal-faint">
                  {q.marks} {Number(q.marks) === 1 ? 'mark' : 'marks'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const chosen = selectedAnswers[q.id] === optIdx;
                  const letter = String.fromCharCode(65 + optIdx);
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className={`flex items-center gap-3 rounded-xl border p-3.5 text-left text-xs font-medium transition ${
                        chosen
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-500 dark:text-indigo-200 ring-1 ring-indigo-500/40 font-semibold'
                          : 'border-portal-border bg-portal-bg/60 text-portal-text hover:border-portal-borderStrong'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                          chosen
                            ? 'bg-indigo-500 text-white'
                            : 'border border-portal-border text-portal-muted'
                        }`}
                      >
                        {letter}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitQuiz}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting
                ? 'Grading & Saving...'
                : `Submit Quiz (${answeredCount}/${questions.length} Answered)`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
