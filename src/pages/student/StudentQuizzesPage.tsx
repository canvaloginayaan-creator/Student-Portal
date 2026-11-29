import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  HelpCircle,
  Calendar,
  Star,
  Award,
  ChevronRight,
  PlayCircle,
  Clock,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { fetchQuizzes, fetchStudentQuizAttempts } from '../../lib/portalApi';
import type { Quiz, QuizAttempt } from '../../types/portal';

type QuizFilter = 'all' | 'open' | 'upcoming' | 'attempted' | 'missed';

export function StudentQuizzesPage() {
  const navigate = useNavigate();
  const { student, currentBatch } = usePortal();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<Record<string, QuizAttempt>>({});
  const [filter, setFilter] = useState<QuizFilter>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student?.id) return;
    setLoading(true);
    Promise.all([
      fetchQuizzes(currentBatch?.id),
      fetchStudentQuizAttempts(student.id),
    ])
      .then(([qList, aList]) => {
        setQuizzes(qList);
        const map: Record<string, QuizAttempt> = {};
        aList.forEach((a) => {
          map[a.quiz_id] = a;
        });
        setAttempts(map);
      })
      .finally(() => setLoading(false));
  }, [student?.id, currentBatch?.id]);

  const now = Date.now();
  const classifyQuiz = (q: Quiz): Exclude<QuizFilter, 'all'> => {
    if (attempts[q.id]) return 'attempted';
    const opens = new Date(q.opens_at).getTime();
    const closes = new Date(q.closes_at).getTime();
    if (now < opens) return 'upcoming';
    if (now <= closes) return 'open';
    return 'missed';
  };

  const counts = {
    all: quizzes.length,
    open: quizzes.filter((q) => classifyQuiz(q) === 'open').length,
    upcoming: quizzes.filter((q) => classifyQuiz(q) === 'upcoming').length,
    attempted: quizzes.filter((q) => classifyQuiz(q) === 'attempted').length,
    missed: quizzes.filter((q) => classifyQuiz(q) === 'missed').length,
  };

  const filtered =
    filter === 'all' ? quizzes : quizzes.filter((q) => classifyQuiz(q) === filter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/classroom')}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-portal-border bg-portal-card text-portal-muted hover:text-portal-text"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex h-11 w-11 items-center justify-center rounded-full badge-obsidian ">
          <HelpCircle className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">Quizzes</h1>
          <p className="text-xs text-portal-muted">Your class quizzes</p>
        </div>
      </div>

      {/* Filter Tabs (matches Screenshot 17) */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', `All (${counts.all})`],
            ['open', `Open (${counts.open})`],
            ['upcoming', `Upcoming (${counts.upcoming})`],
            ['attempted', `Attempted (${counts.attempted})`],
            ['missed', `Missed (${counts.missed})`],
          ] as [QuizFilter, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
              filter === key
                ? 'bg-portal-elevated text-zinc-900 dark:text-white ring-1 ring-portal-accentBorder'
                : 'text-portal-muted hover:bg-portal-card hover:text-portal-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
          Loading quizzes...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-12 text-center">
          <p className="text-sm font-semibold text-portal-text">No quizzes in this tab</p>
          <p className="mt-1 text-xs text-portal-muted">
            Select &quot;All&quot; to see all published and attempted quizzes.
          </p>
        </div>
      ) : (
        <div key={filter} className="animate-step-enter space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-portal-faint">
              {filter === 'attempted' ? 'My Attempts' : 'Class Quizzes'}
            </span>
            <span className="rounded-full bg-portal-card border border-portal-border px-2 py-0.5 text-[10px] font-bold text-portal-muted">
              {filtered.length}
            </span>
          </div>

          {filtered.map((quiz) => {
            const state = classifyQuiz(quiz);
            const att = attempts[quiz.id];
            const closesStr = new Date(quiz.closes_at).toLocaleString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              hour12: true,
            });

            return (
              <Link
                key={quiz.id}
                to={`/classroom/quizzes/${quiz.id}`}
                className={`group flex items-center justify-between gap-4 rounded-2xl border border-portal-border border-l-4 ${
                  state === 'attempted'
                    ? 'border-l-emerald-500'
                    : state === 'open'
                    ? 'border-l-zinc-900 dark:border-l-white'
                    : 'border-l-amber-500'
                } bg-portal-card p-5 transition-all hover:border-portal-borderStrong hover:bg-portal-cardHover`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      state === 'attempted'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-portal-accentSoft text-portal-text'
                    }`}
                  >
                    {state === 'attempted' ? (
                      <Award className="h-5 w-5" />
                    ) : state === 'open' ? (
                      <PlayCircle className="h-5 w-5" />
                    ) : (
                      <Clock className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-portal-faint">
                      Quiz · {quiz.duration_minutes} mins
                    </span>
                    <h3 className="truncate text-[15px] font-bold text-portal-text group-hover:text-portal-text transition-colors">
                      {quiz.title}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-portal-muted">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-portal-faint" />
                        Closes {closesStr}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-portal-faint" />
                        {quiz.total_marks} marks
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {att ? (
                    <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-500 dark:text-emerald-300 ring-1 ring-emerald-500/30">
                      Scored {att.score}/{att.total_marks}
                    </span>
                  ) : state === 'open' ? (
                    <span className="rounded-full bg-portal-accentSoft px-3.5 py-1 text-xs font-bold text-portal-text ring-1 ring-zinc-900/15 dark:ring-white/20">
                      Attempt Now
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-500/15 px-3 py-1 text-xs font-semibold text-portal-muted capitalize">
                      {state}
                    </span>
                  )}
                  <ChevronRight className="h-4 w-4 text-portal-faint group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
