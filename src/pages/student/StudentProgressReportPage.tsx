import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  FileBarChart2,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  Star,
  ChevronLeft,
  ChevronRight,
  Info,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  fetchAssignments,
  fetchQuizzes,
  fetchStudentQuizAttempts,
  fetchStudentSubmissions,
} from '../../lib/portalApi';

interface MarksheetItem {
  id: string;
  code: string;
  type: 'ASSIGNMENT' | 'MID' | 'QUIZ' | string;
  title: string;
  date: string;
  totalMarks: number;
  obtainedMarks: number | null;
  status: 'Pass' | 'Fail' | 'Pending' | 'Upcoming';
  feedback?: string | null;
  link: string;
}

export function StudentProgressReportPage() {
  const navigate = useNavigate();
  const { student, currentBatch } = usePortal();
  const [items, setItems] = useState<MarksheetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'Pass' | 'Fail' | 'Pending'>('all');
  const [page, setPage] = useState(1);
  const perPage = 5;

  useEffect(() => {
    if (!student?.id) return;
    setLoading(true);
    Promise.all([
      fetchAssignments(currentBatch?.id),
      fetchStudentSubmissions(student.id),
      fetchQuizzes(currentBatch?.id),
      fetchStudentQuizAttempts(student.id),
    ])
      .then(([assignments, subs, quizzes, attempts]) => {
        const subMap = new Map(subs.map((s) => [s.assignment_id, s]));
        const attMap = new Map(attempts.map((a) => [a.quiz_id, a]));

        const built: MarksheetItem[] = [];

        // Chronological order by due_at / closes_at
        const sortedAssignments = [...assignments].sort(
          (a, b) => new Date(a.due_at).getTime() - new Date(b.due_at).getTime()
        );

        sortedAssignments.forEach((a, idx) => {
          const sub = subMap.get(a.id);
          const isGraded =
            sub?.status === 'Graded' &&
            sub.marks_obtained !== null &&
            sub.marks_obtained !== undefined;

          let status: MarksheetItem['status'] = 'Upcoming';
          let obtained: number | null = null;
          if (isGraded && sub) {
            obtained = Number(sub.marks_obtained);
            status = obtained / a.total_marks >= 0.6 ? 'Pass' : 'Fail';
          } else if (sub) {
            status = 'Pending';
          } else if (new Date(a.due_at).getTime() < Date.now()) {
            status = 'Fail';
            obtained = 0;
          }

          built.push({
            id: a.id,
            code: a.code_label || `A${idx + 1}`,
            type: a.category || 'ASSIGNMENT',
            title: a.title,
            date: a.due_at,
            totalMarks: a.total_marks,
            obtainedMarks: obtained,
            status,
            feedback: sub?.feedback,
            link: `/classroom/assignments/${a.id}`,
          });
        });

        const sortedQuizzes = [...quizzes].sort(
          (a, b) => new Date(a.closes_at).getTime() - new Date(b.closes_at).getTime()
        );

        sortedQuizzes.forEach((q, idx) => {
          const att = attMap.get(q.id);
          let status: MarksheetItem['status'] = 'Upcoming';
          let obtained: number | null = null;
          if (att) {
            obtained = Number(att.score);
            status = obtained / q.total_marks >= 0.6 ? 'Pass' : 'Fail';
          } else if (new Date(q.closes_at).getTime() < Date.now()) {
            status = 'Fail';
            obtained = 0;
          }

          built.push({
            id: q.id,
            code: q.code_label || `Q${idx + 1}`,
            type: 'QUIZ',
            title: q.title,
            date: q.closes_at,
            totalMarks: q.total_marks,
            obtainedMarks: obtained,
            status,
            link: `/classroom/quizzes/${q.id}`,
          });
        });

        built.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setItems(built);
      })
      .finally(() => setLoading(false));
  }, [student?.id, currentBatch?.id]);

  const gradedItems = items.filter((i) => i.status === 'Pass' || i.status === 'Fail');
  const passedItems = items.filter((i) => i.status === 'Pass');
  const failedItems = items.filter((i) => i.status === 'Fail');
  const pendingItems = items.filter((i) => i.status === 'Pending');
  const upcomingItems = items.filter((i) => i.status === 'Upcoming');

  const earnedMarks = gradedItems.reduce((sum, i) => sum + (i.obtainedMarks || 0), 0);
  const gradedPossible = gradedItems.reduce((sum, i) => sum + i.totalMarks, 0);
  const lostMarks = Math.max(0, gradedPossible - earnedMarks);
  const awaitingMarks = pendingItems.reduce((sum, i) => sum + i.totalMarks, 0);
  const stillToComeMarks = upcomingItems.reduce((sum, i) => sum + i.totalMarks, 0);
  const grandTotalMarks = items.reduce((sum, i) => sum + i.totalMarks, 0) || 1;

  const overallScorePct =
    gradedPossible > 0 ? Math.round((earnedMarks / gradedPossible) * 100) : 0;
  const isPassingOverall = overallScorePct >= 60;

  // SVG Ring calculations
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (Math.min(100, overallScorePct) / 100) * circumference;

  const filteredList = items.filter((i) => {
    if (filter === 'all') return true;
    return i.status === filter;
  });

  const totalPages = Math.max(1, Math.ceil(filteredList.length / perPage));
  const paginated = filteredList.slice((page - 1) * perPage, page * perPage);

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
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
          <FileBarChart2 className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">Progress Report</h1>
          <p className="text-xs text-portal-muted">Your marksheet for this class</p>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
          Calculating your marksheet...
        </div>
      ) : (
        <>
          {/* CARD 1: Overall Score Ring + 4 Mini Stats (Matches Screenshot 19!) */}
          <div className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              {/* Circular Ring */}
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-slate-200 dark:text-white/10"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="url(#scoreGrad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-extrabold text-portal-text">
                    {overallScorePct}%
                  </span>
                  <span className="text-[10px] text-portal-faint">Score</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isPassingOverall
                      ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30'
                  }`}
                >
                  {isPassingOverall ? 'Pass' : 'Below 60%'}
                </span>
                <p className="text-2xl font-extrabold text-portal-text">
                  {earnedMarks}
                  <span className="text-base font-semibold text-portal-muted">
                    /{gradedPossible}
                  </span>
                </p>
                <p className="text-xs text-portal-muted">Marks obtained so far</p>
                {awaitingMarks > 0 && (
                  <p className="flex items-center gap-1.5 pt-1 text-xs text-amber-400/90">
                    <Info className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {awaitingMarks} marks across {pendingItems.length} submitted items are
                      currently awaiting instructor grading.
                    </span>
                  </p>
                )}
              </div>
            </div>

            {/* 4 Mini Summary Boxes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-portal-border bg-portal-bg/60 p-3.5">
                <p className="text-base font-extrabold text-portal-text">
                  {gradedItems.length}/{items.length}
                </p>
                <p className="text-[11px] text-portal-muted">Graded</p>
              </div>
              <div className="rounded-xl border border-portal-border bg-portal-bg/60 p-3.5">
                <p className="text-base font-extrabold text-emerald-400">{passedItems.length}</p>
                <p className="text-[11px] text-portal-muted">Passed</p>
              </div>
              <div className="rounded-xl border border-portal-border bg-portal-bg/60 p-3.5">
                <p className="text-base font-extrabold text-rose-400">{failedItems.length}</p>
                <p className="text-[11px] text-portal-muted">Failed</p>
              </div>
              <div className="rounded-xl border border-portal-border bg-portal-bg/60 p-3.5">
                <p className="text-base font-extrabold text-amber-400">{pendingItems.length}</p>
                <p className="text-[11px] text-portal-muted">Pending</p>
              </div>
            </div>
          </div>

          {/* CARD 2: Score per item (% of marks, by date) Bar Chart */}
          <div className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-sm font-bold text-portal-text">Score per item</h2>
              <span className="text-xs text-portal-faint">% of marks, by date</span>
            </div>

            <div className="relative h-48 pt-4 pb-6 px-2">
              {/* Y-axis reference lines: 100%, 60% Pass mark, 0% */}
              <div className="pointer-events-none absolute inset-x-0 top-4 flex items-center gap-2 text-[10px] text-portal-faint">
                <span className="w-6">100</span>
                <div className="h-px flex-1 bg-portal-border" />
              </div>

              <div
                className="pointer-events-none absolute inset-x-0 flex items-center gap-2 text-[10px] text-indigo-400/80"
                style={{ top: '44%' }}
              >
                <span className="w-6">60</span>
                <div className="h-px flex-1 border-t border-dashed border-indigo-400/50" />
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-6 flex items-center gap-2 text-[10px] text-portal-faint">
                <span className="w-6">0</span>
                <div className="h-px flex-1 bg-portal-border" />
              </div>

              {/* Bars */}
              <div className="relative ml-8 flex h-full items-end justify-between gap-2 overflow-x-auto">
                {items.map((item) => {
                  const pct =
                    item.obtainedMarks !== null
                      ? Math.round((item.obtainedMarks / item.totalMarks) * 100)
                      : 0;

                  return (
                    <Link
                      key={item.id}
                      to={item.link}
                      title={`${item.title}: ${
                        item.obtainedMarks !== null
                          ? `${item.obtainedMarks}/${item.totalMarks} (${pct}%)`
                          : item.status
                      }`}
                      className="group flex flex-1 min-w-[28px] flex-col items-center h-full justify-end"
                    >
                      {item.status === 'Pass' || item.status === 'Fail' ? (
                        <div
                          className={`w-6 sm:w-7 rounded-t-md transition-all group-hover:brightness-110 ${
                            item.status === 'Pass'
                              ? 'bg-gradient-to-t from-indigo-600 to-emerald-400'
                              : 'bg-gradient-to-t from-rose-600 to-rose-400'
                          }`}
                          style={{ height: `${Math.max(8, pct)}%` }}
                        />
                      ) : (
                        <div className="flex h-7 w-6 sm:w-7 items-center justify-center rounded-md border border-amber-500/30 bg-awaiting-stripes text-[9px] text-amber-300">
                          ⏳
                        </div>
                      )}
                      <span className="mt-2 font-mono text-[10px] font-semibold text-portal-muted group-hover:text-indigo-400">
                        {item.code}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-portal-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-400" /> Pass
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-400" /> Fail
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-400/70" /> Pending
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 border-t border-dashed border-indigo-400" /> Pass mark (60%)
              </span>
            </div>
          </div>

          {/* CARD 3: Marks breakdown segmented bar */}
          <div className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-portal-text">Marks breakdown</h2>
              <span className="text-xs text-portal-faint">
                {grandTotalMarks} marks in total
              </span>
            </div>

            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              {earnedMarks > 0 && (
                <div
                  className="bg-emerald-500"
                  style={{ width: `${(earnedMarks / grandTotalMarks) * 100}%` }}
                />
              )}
              {lostMarks > 0 && (
                <div
                  className="bg-rose-500"
                  style={{ width: `${(lostMarks / grandTotalMarks) * 100}%` }}
                />
              )}
              {awaitingMarks > 0 && (
                <div
                  className="bg-awaiting-stripes"
                  style={{ width: `${(awaitingMarks / grandTotalMarks) * 100}%` }}
                />
              )}
              {stillToComeMarks > 0 && (
                <div
                  className="bg-indigo-500/35"
                  style={{ width: `${(stillToComeMarks / grandTotalMarks) * 100}%` }}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-portal-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                Earned <strong className="text-portal-text">{earnedMarks}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" />
                Lost <strong className="text-portal-text">{lostMarks}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" />
                Awaiting grading <strong className="text-portal-text">{awaitingMarks}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-indigo-400/50" />
                Still to come <strong className="text-portal-text">{stillToComeMarks}</strong>
              </span>
            </div>
          </div>

          {/* SECTION 4: All items paginated list */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-portal-text">All items</h2>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', `All (${items.length})`],
                    ['Pass', `Pass (${passedItems.length})`],
                    ['Fail', `Fail (${failedItems.length})`],
                    ['Pending', `Pending (${pendingItems.length})`],
                  ] as ['all' | 'Pass' | 'Fail' | 'Pending', string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setFilter(key);
                      setPage(1);
                    }}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                      filter === key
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
              {paginated.map((item) => {
                const dateFormatted = new Date(item.date).toLocaleString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                });

                return (
                  <Link
                    key={item.id}
                    to={item.link}
                    className={`flex items-center justify-between gap-4 rounded-2xl border border-portal-border border-l-4 ${
                      item.status === 'Pass'
                        ? 'border-l-emerald-500'
                        : item.status === 'Fail'
                        ? 'border-l-rose-500'
                        : item.status === 'Pending'
                        ? 'border-l-amber-500'
                        : 'border-l-indigo-500'
                    } bg-portal-card p-4 sm:p-5 transition hover:bg-portal-cardHover`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          item.status === 'Pass'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : item.status === 'Fail'
                            ? 'bg-rose-500/15 text-rose-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {item.status === 'Pass' ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : item.status === 'Fail' ? (
                          <XCircle className="h-5 w-5" />
                        ) : (
                          <Clock className="h-5 w-5" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-portal-faint">
                          {item.type}
                        </span>
                        <p className="truncate text-sm font-bold text-portal-text">
                          {item.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-portal-muted">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-portal-faint" />
                            {dateFormatted}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3 w-3 text-portal-faint" />
                            {item.totalMarks} marks
                          </span>
                        </div>
                        {item.feedback && (
                          <p className="mt-1 truncate text-xs text-cyan-400">
                            Feedback: &ldquo;{item.feedback}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      {item.obtainedMarks !== null ? (
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            item.status === 'Pass'
                              ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                              : 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30'
                          }`}
                        >
                          {item.obtainedMarks}/{item.totalMarks} · {item.status}
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-400 ring-1 ring-amber-500/30">
                          {item.status}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-portal-border bg-portal-card p-1.5 text-portal-muted disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPage(idx + 1)}
                    className={`h-8 w-8 rounded-lg text-xs font-bold ${
                      page === idx + 1
                        ? 'bg-indigo-600 text-white'
                        : 'border border-portal-border bg-portal-card text-portal-muted'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-portal-border bg-portal-card p-1.5 text-portal-muted disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
