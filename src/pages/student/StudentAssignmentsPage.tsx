import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ClipboardList,
  Calendar,
  Star,
  ChevronRight,
  CheckCircle2,
  Clock,
  Award,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { fetchAssignments, fetchStudentSubmissions } from '../../lib/portalApi';
import type { Assignment, Submission } from '../../types/portal';

export function StudentAssignmentsPage() {
  const navigate = useNavigate();
  const { student, currentBatch } = usePortal();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Record<string, Submission>>({});
  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student?.id) return;
    setLoading(true);
    Promise.all([
      fetchAssignments(currentBatch?.id),
      fetchStudentSubmissions(student.id),
    ])
      .then(([list, subs]) => {
        setAssignments(list);
        const map: Record<string, Submission> = {};
        subs.forEach((s) => {
          map[s.assignment_id] = s;
        });
        setSubmissions(map);
      })
      .finally(() => setLoading(false));
  }, [student?.id, currentBatch?.id]);

  const pendingList = assignments.filter((a) => !submissions[a.id]);
  const submittedList = assignments.filter((a) => Boolean(submissions[a.id]));

  const filtered =
    filter === 'pending'
      ? pendingList
      : filter === 'submitted'
      ? submittedList
      : assignments;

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
          <ClipboardList className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">Assignments</h1>
          <p className="text-xs text-portal-muted">Your class assignments</p>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'all', label: `All (${assignments.length})` },
          { key: 'pending', label: `Pending (${pendingList.length})` },
          { key: 'submitted', label: `Submitted (${submittedList.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key as 'all' | 'pending' | 'submitted')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
              filter === tab.key
                ? 'bg-portal-elevated text-zinc-900 dark:text-white ring-1 ring-portal-accentBorder'
                : 'text-portal-muted hover:bg-portal-card hover:text-portal-text'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
          Loading assignments from Supabase...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-12 text-center">
          <p className="text-sm font-semibold text-portal-text">No assignments in this view</p>
          <p className="mt-1 text-xs text-portal-muted">
            Switch filter tabs above to view all assignments.
          </p>
        </div>
      ) : (
        <div key={filter} className="animate-step-enter space-y-3.5">
          {filtered.map((item) => {
            const sub = submissions[item.id];
            const isPastDue = new Date(item.due_at).getTime() < Date.now() && !item.allow_late;
            const isOpen = !isPastDue;
            const isGraded = sub?.status === 'Graded' && sub.marks_obtained !== null && sub.marks_obtained !== undefined;

            const borderColor = isGraded
              ? 'border-l-zinc-500 dark:border-l-zinc-300'
              : sub
              ? 'border-l-emerald-500'
              : isOpen
              ? 'border-l-zinc-900 dark:border-l-white'
              : 'border-l-rose-500';

            const dueFormatted = new Date(item.due_at).toLocaleString('en-GB', {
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
                to={`/classroom/assignments/${item.id}`}
                className={`group flex items-center justify-between gap-4 rounded-2xl border border-portal-border border-l-4 ${borderColor} bg-portal-card p-5 transition-all hover:border-portal-borderStrong hover:bg-portal-cardHover`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      isGraded
                        ? 'bg-portal-accentSoft text-portal-text'
                        : sub
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-portal-accentSoft text-portal-text'
                    }`}
                  >
                    {isGraded ? (
                      <Award className="h-5 w-5" />
                    ) : sub ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <Clock className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-portal-faint">
                      {item.category}
                    </span>
                    <h3 className="truncate text-[15px] font-bold text-portal-text group-hover:text-zinc-950 dark:group-hover:text-white transition-colors">
                      {item.title}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-portal-muted">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-portal-faint" />
                        {dueFormatted}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-portal-faint" />
                        {item.total_marks} marks
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {isGraded ? (
                    <span className="rounded-full bg-portal-accentSoft px-3 py-1 text-xs font-bold text-zinc-900 dark:text-zinc-100 ring-1 ring-zinc-900/15 dark:ring-white/20">
                      Graded · {sub.marks_obtained}/{item.total_marks}
                    </span>
                  ) : sub ? (
                    <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500 dark:text-emerald-300 ring-1 ring-emerald-500/30">
                      Submitted
                    </span>
                  ) : isOpen ? (
                    <span className="rounded-full bg-portal-accentSoft px-3 py-1 text-xs font-semibold text-zinc-900 dark:text-zinc-100 ring-1 ring-zinc-900/15 dark:ring-white/20">
                      Open · Submit
                    </span>
                  ) : (
                    <span className="rounded-full bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-400 ring-1 ring-rose-500/30">
                      Closed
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
