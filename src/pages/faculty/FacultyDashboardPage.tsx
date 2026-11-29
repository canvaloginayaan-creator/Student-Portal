import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileCheck2,
  HelpCircle,
  CalendarCheck2,
  PlusCircle,
  Megaphone,
  BookOpen,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  fetchAllQuizAttempts,
  fetchAllStudents,
  fetchAllSubmissions,
  fetchAssignments,
  fetchAttendanceForBatch,
  fetchQuizzes,
} from '../../lib/portalApi';
import type { Assignment, Submission } from '../../types/portal';

export function FacultyDashboardPage() {
  const { faculty, batches } = usePortal();
  const [now, setNow] = useState(new Date());

  const [metrics, setMetrics] = useState({
    studentsCount: 4,
    ungradedCount: 10,
    quizzesCount: 2,
    quizAttemptsCount: 3,
    sessionsCount: 21,
  });
  const [recentUngraded, setRecentUngraded] = useState<
    (Submission & { assignmentTitle?: string; totalMarks?: number })[]
  >([]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const activeBatchId = batches.find((b) => b.is_active)?.id || batches[0]?.id;
    Promise.all([
      fetchAllStudents(),
      fetchAssignments(),
      fetchAllSubmissions(),
      fetchQuizzes(),
      fetchAllQuizAttempts(),
      activeBatchId
        ? fetchAttendanceForBatch(activeBatchId)
        : Promise.resolve({ sessions: [], records: [] }),
    ])
      .then(([students, assignments, subs, quizzes, attempts, att]) => {
        const aMap = new Map<string, Assignment>(assignments.map((a) => [a.id, a]));
        const ungraded = subs.filter((s) => s.status !== 'Graded');
        setMetrics({
          studentsCount: students.length,
          ungradedCount: ungraded.length,
          quizzesCount: quizzes.length,
          quizAttemptsCount: attempts.length,
          sessionsCount: att.sessions.length,
        });
        setRecentUngraded(
          ungraded.slice(0, 5).map((s) => ({
            ...s,
            assignmentTitle: aMap.get(s.assignment_id)?.title || 'Class Assignment',
            totalMarks: aMap.get(s.assignment_id)?.total_marks || 10,
          }))
        );
      })
      .catch(() => {});
  }, [batches]);

  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-8">
      {/* Faculty Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-portal-border bg-portal-card p-6 sm:p-8 shadow-portal">
        <div className="pointer-events-none absolute -right-14 -top-14 h-64 w-64 rounded-full bg-gradient-to-br from-cyan-500/20 via-indigo-500/15 to-transparent blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-400 ring-1 ring-cyan-500/30">
              {faculty?.role || 'Instructor'} · {faculty?.department || 'Academic Faculty'}
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-portal-text">
              {greeting}, {faculty?.full_name || 'Instructor'}
            </h1>
            <p className="mt-1 font-mono text-xs text-portal-muted">
              {now.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}{' '}
              · {now.toLocaleTimeString('en-US')} · {faculty?.campus}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/faculty/assignments"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110"
            >
              <PlusCircle className="h-4 w-4" /> Upload Assignment
            </Link>
            <Link
              to="/faculty/quizzes"
              className="inline-flex items-center gap-2 rounded-xl border border-portal-borderStrong bg-portal-elevated px-4 py-2.5 text-xs font-bold text-indigo-400 hover:bg-indigo-500/20"
            >
              <HelpCircle className="h-4 w-4" /> Create Quiz
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/faculty/batches"
          className="rounded-2xl border border-portal-border bg-portal-card p-5 shadow-portal transition hover:border-portal-borderStrong"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-portal-muted">Enrolled Students</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-portal-text">
            {metrics.studentsCount}
          </p>
          <p className="mt-1 text-[11px] text-portal-faint">
            Across {batches.filter((b) => b.is_active).length} active batches
          </p>
        </Link>

        <Link
          to="/faculty/assignments"
          className="rounded-2xl border border-amber-500/25 bg-portal-card p-5 shadow-portal transition hover:border-amber-500/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-portal-muted">Awaiting Grading</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <FileCheck2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-amber-400">
            {metrics.ungradedCount}
          </p>
          <p className="mt-1 text-[11px] text-portal-faint">
            Click to review &amp; grade student work
          </p>
        </Link>

        <Link
          to="/faculty/quizzes"
          className="rounded-2xl border border-portal-border bg-portal-card p-5 shadow-portal transition hover:border-portal-borderStrong"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-portal-muted">Active Quizzes</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
              <HelpCircle className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-portal-text">
            {metrics.quizzesCount}
          </p>
          <p className="mt-1 text-[11px] text-portal-faint">
            {metrics.quizAttemptsCount} student attempts recorded
          </p>
        </Link>

        <Link
          to="/faculty/attendance"
          className="rounded-2xl border border-portal-border bg-portal-card p-5 shadow-portal transition hover:border-portal-borderStrong"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-portal-muted">Classes Logged</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <CalendarCheck2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-portal-text">
            {metrics.sessionsCount}
          </p>
          <p className="mt-1 text-[11px] text-portal-faint">Sign today&apos;s class register</p>
        </Link>
      </div>

      {/* Two-Column Grid: Submissions Queue + Teaching Register */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Needs Grading Queue */}
        <div className="lg:col-span-7 rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-portal-text">
                Submissions Awaiting Grading
              </h2>
              <p className="text-xs text-portal-muted">
                Grades immediately sync to each student&apos;s Progress Report
              </p>
            </div>
            <Link
              to="/faculty/assignments"
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 hover:underline"
            >
              Open Grading Studio <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentUngraded.length === 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs text-emerald-400">
              <CheckCircle2 className="h-4 w-4" /> All submitted assignments are graded!
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentUngraded.map((sub) => (
                <Link
                  key={sub.id}
                  to={`/faculty/assignments?assignment=${sub.assignment_id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-portal-border bg-portal-bg/60 px-4 py-3 transition hover:border-indigo-500/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-portal-text">
                      {sub.assignmentTitle}
                    </p>
                    <p className="text-[11px] text-portal-muted">
                      {sub.student?.full_name || 'Student'}{' '}
                      <span className="font-mono text-portal-faint">
                        ({sub.student?.student_id || 'ID'})
                      </span>{' '}
                      ·{' '}
                      {new Date(sub.submitted_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </p>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-400">
                    <AlertCircle className="h-3 w-3" /> Grade ({sub.totalMarks}m)
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Teaching Schedule & Quick Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-portal-text">Teaching Register</h2>
              <Link
                to="/faculty/attendance"
                className="text-xs font-bold text-cyan-400 hover:underline"
              >
                Mark Attendance →
              </Link>
            </div>

            <div className="space-y-2.5">
              {(
                faculty?.schedule_slots && faculty.schedule_slots.length > 0
                  ? faculty.schedule_slots
                  : [
                      {
                        time: '18:00–20:00',
                        course: 'Frontend Web Development',
                        room: 'Lab 204',
                      },
                    ]
              ).map((slot, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl border border-portal-border bg-portal-bg/60 px-4 py-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 text-indigo-400" />
                    <div>
                      <p className="font-bold text-portal-text">{slot.course}</p>
                      <p className="text-[11px] text-portal-muted">{slot.room}</p>
                    </div>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-cyan-400">
                    {slot.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Faculty Quick Shortcuts */}
          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/faculty/study-guides"
              className="flex items-center gap-2.5 rounded-xl border border-portal-border bg-portal-card p-3.5 text-xs font-bold text-portal-text hover:border-portal-borderStrong"
            >
              <BookOpen className="h-4 w-4 text-amber-400" /> Study Guides
            </Link>
            <Link
              to="/faculty/announcements"
              className="flex items-center gap-2.5 rounded-xl border border-portal-border bg-portal-card p-3.5 text-xs font-bold text-portal-text hover:border-portal-borderStrong"
            >
              <Megaphone className="h-4 w-4 text-indigo-400" /> Broadcast Alert
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
