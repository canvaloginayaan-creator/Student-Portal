import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MonitorPlay,
  GraduationCap,
  User,
  Clock,
  BookOpen,
  ClipboardCheck,
  HelpCircle,
  CalendarCheck,
  MessageSquare,
  FileBarChart2,
  BookMarked,
  ExternalLink,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { getCourseExternalUrl } from '../../lib/portalUrls';
import {
  fetchAssignments,
  fetchAttendanceForBatch,
  fetchForumPosts,
  fetchQuizzes,
  fetchStudentQuizAttempts,
  fetchStudentSubmissions,
  fetchStudyGuides,
} from '../../lib/portalApi';

export function StudentClassroomPage() {
  const { student, currentBatch } = usePortal();

  const [stats, setStats] = useState({
    assignmentsTotal: 11,
    assignmentsPending: 2,
    quizzesCompleted: 1,
    quizzesOpen: 1,
    attendancePct: 90,
    classesHeld: 21,
    forumCount: 2,
    overallPct: 80,
    studyGuidesCount: 1,
  });

  useEffect(() => {
    if (!student?.id || !currentBatch?.id) return;
    Promise.all([
      fetchAssignments(currentBatch.id),
      fetchStudentSubmissions(student.id),
      fetchQuizzes(currentBatch.id),
      fetchStudentQuizAttempts(student.id),
      fetchAttendanceForBatch(currentBatch.id),
      fetchForumPosts(currentBatch.id),
      fetchStudyGuides(),
    ])
      .then(([assignments, subs, quizzes, attempts, att, posts, guides]) => {
        const subSet = new Set(subs.map((s) => s.assignment_id));
        const now = Date.now();
        const openPending = assignments.filter(
          (a) => !subSet.has(a.id) && (new Date(a.due_at).getTime() > now || a.allow_late)
        ).length;

        const attemptSet = new Set(attempts.map((a) => a.quiz_id));
        const openQuizzes = quizzes.filter(
          (q) => !attemptSet.has(q.id) && new Date(q.closes_at).getTime() > now
        ).length;

        const myAtt = att.records.filter((r) => r.student_id === student.id);
        const present = myAtt.filter((r) => r.status !== 'Absent').length;
        const attPct =
          myAtt.length > 0 ? Math.round((present / myAtt.length) * 100) : 100;

        // Calculate overall graded percentage
        let obtained = 0;
        let gradedMax = 0;
        subs.forEach((s) => {
          if (s.status === 'Graded' && s.marks_obtained !== null && s.marks_obtained !== undefined) {
            const a = assignments.find((x) => x.id === s.assignment_id);
            if (a) {
              obtained += Number(s.marks_obtained);
              gradedMax += Number(a.total_marks);
            }
          }
        });
        attempts.forEach((at) => {
          obtained += Number(at.score);
          gradedMax += Number(at.total_marks);
        });
        const overallPct = gradedMax > 0 ? Math.round((obtained / gradedMax) * 100) : 80;

        setStats({
          assignmentsTotal: assignments.length,
          assignmentsPending: openPending,
          quizzesCompleted: attempts.length,
          quizzesOpen: openQuizzes,
          attendancePct: attPct,
          classesHeld: myAtt.length || att.sessions.length,
          forumCount: posts.length,
          overallPct,
          studyGuidesCount: guides.length,
        });
      })
      .catch(() => {});
  }, [student?.id, currentBatch?.id]);

  const cards = [
    {
      title: `${stats.assignmentsTotal} Assignments`,
      subtitle:
        stats.assignmentsPending > 0
          ? `${stats.assignmentsPending} open to submit`
          : 'All caught up',
      to: '/classroom/assignments',
      icon: ClipboardCheck,
      tone: 'text-zinc-800 dark:text-zinc-200 bg-portal-accentSoft',
    },
    {
      title: 'Quiz',
      subtitle:
        stats.quizzesOpen > 0
          ? `${stats.quizzesOpen} open · ${stats.quizzesCompleted} completed`
          : `${stats.quizzesCompleted} completed`,
      to: '/classroom/quizzes',
      icon: HelpCircle,
      tone: 'text-zinc-800 dark:text-zinc-200 bg-portal-accentSoft',
    },
    {
      title: 'Attendance',
      subtitle: `${stats.attendancePct}% · ${stats.classesHeld} classes`,
      to: '/classroom/attendance',
      icon: CalendarCheck,
      tone: 'text-emerald-500 dark:text-emerald-400 bg-emerald-500/10',
    },
    {
      title: 'Class Forum',
      subtitle:
        stats.forumCount > 0 ? `${stats.forumCount} active threads` : 'Start the conversation',
      to: '/classroom/forum',
      icon: MessageSquare,
      tone: 'text-zinc-800 dark:text-zinc-200 bg-portal-accentSoft',
    },
    {
      title: 'Progress Report',
      subtitle: `Overall ${stats.overallPct}%`,
      to: '/classroom/progress-report',
      icon: FileBarChart2,
      tone: 'text-zinc-800 dark:text-zinc-200 bg-portal-accentSoft',
    },
    {
      title: `${stats.studyGuidesCount} Study Guide${stats.studyGuidesCount === 1 ? '' : 's'}`,
      subtitle: 'Read and check yourself',
      to: '/study-guides',
      icon: BookMarked,
      tone: 'text-amber-500 dark:text-amber-400 bg-amber-500/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full badge-obsidian ">
          <MonitorPlay className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">Classroom</h1>
          <p className="text-xs text-portal-muted">Your current class</p>
        </div>
      </div>

      {/* Batch Subheader */}
      <div className="flex items-center gap-2 pt-1">
        <GraduationCap className="h-4 w-4 text-zinc-800 dark:text-zinc-200" />
        <h2 className="text-base font-bold text-portal-text">
          {currentBatch?.batch_name || 'BanoQabil 5.0 Fall Session'}
        </h2>
      </div>

      {/* 3-Row Class Info Card */}
      <div className="divide-y divide-portal-border rounded-2xl border border-portal-border bg-portal-card shadow-portal">
        <div className="flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl badge-obsidian ">
            <User className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-portal-muted">Teacher</p>
            <p className="text-sm font-bold text-portal-text">
              {currentBatch?.instructor_name || 'Basit Hussain'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl badge-obsidian ">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-portal-text">Your next class is today</p>
            <p className="text-xs text-portal-muted">
              {currentBatch?.class_time_short || 'Sat-Sun · 6pm–8pm'} ·{' '}
              {currentBatch?.campus || 'Anjuman Complex Campus'}
            </p>
          </div>
        </div>

        {(() => {
          const courseTitle = currentBatch?.course_title || 'Frontend Web Development';
          const courseUrl = getCourseExternalUrl(courseTitle);
          if (courseUrl) {
            return (
              <a
                href={courseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 p-5 transition-colors hover:bg-portal-cardHover rounded-b-2xl"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl badge-obsidian transition-transform duration-200 group-hover:scale-105">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs text-portal-muted">Course</p>
                    <p className="inline-flex items-center gap-1.5 text-sm font-bold text-portal-text group-hover:underline underline-offset-4">
                      <span>{courseTitle}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-portal-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-portal-text" />
                    </p>
                  </div>
                </div>
              </a>
            );
          }
          return (
            <div className="flex items-center gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl badge-obsidian ">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-portal-muted">Course</p>
                <p className="text-sm font-bold text-portal-text">{courseTitle}</p>
              </div>
            </div>
          );
        })()}
      </div>

      {/* 6-Tile Classroom Action Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ title, subtitle, to, icon: Icon, tone }) => (
          <Link
            key={title}
            to={to}
            className="group flex items-center gap-4 rounded-2xl border border-portal-border bg-portal-card p-5 transition-all hover:-translate-y-0.5 hover:border-portal-borderStrong hover:bg-portal-cardHover hover:shadow-portal"
          >
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-portal-text group-hover:text-zinc-950 dark:group-hover:text-white transition-colors">
                {title}
              </p>
              <p className="truncate text-xs text-portal-muted mt-0.5">{subtitle}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
