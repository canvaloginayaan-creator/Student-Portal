import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  GraduationCap,
  CalendarCheck,
  CreditCard,
  ClipboardList,
  FileText,
  HelpCircle,
  MessageSquare,
  ChevronDown,
  MapPin,
  User,
  ExternalLink,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { fetchAttendanceForBatch } from '../../lib/portalApi';
import { getCourseExternalUrl } from '../../lib/portalUrls';

export function StudentHomePage() {
  const { student, currentBatch } = usePortal();
  const [now, setNow] = useState(new Date());
  const [upNextOpen, setUpNextOpen] = useState(false);
  const [attendanceStats, setAttendanceStats] = useState({
    held: 21,
    present: 19,
    absent: 2,
    pct: 90,
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!student?.id || !currentBatch?.id) return;
    fetchAttendanceForBatch(currentBatch.id)
      .then(({ sessions, records }) => {
        const myRecords = records.filter((r) => r.student_id === student.id);
        if (sessions.length === 0) return;
        if (myRecords.length === 0) {
          setAttendanceStats({
            held: sessions.length,
            present: sessions.length,
            absent: 0,
            pct: 100,
          });
          return;
        }
        const present = myRecords.filter((r) => r.status !== 'Absent').length;
        const absent = myRecords.filter((r) => r.status === 'Absent').length;
        const total = myRecords.length;
        const pct = total > 0 ? Math.round((present / total) * 100) : 100;
        setAttendanceStats({ held: total, present, absent, pct });
      })
      .catch(() => {});
  }, [student?.id, currentBatch?.id]);

  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = student?.full_name.split(' ')[0] || 'Student';

  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });

  const dayOfWeek = now.getDay();
  const isClassDay = dayOfWeek === 0 || dayOfWeek === 6;

  const shortcuts = [
    { label: 'View ID card', to: '/id-card', icon: CreditCard },
    { label: 'Change requests', to: '/requests', icon: ClipboardList },
    { label: 'Attendance', to: '/classroom/attendance', icon: CalendarCheck },
    { label: 'Assignments', to: '/classroom/assignments', icon: FileText },
    { label: 'Quiz', to: '/classroom/quizzes', icon: HelpCircle },
    { label: 'Class forum', to: '/classroom/forum', icon: MessageSquare },
  ];

  return (
    <div className="space-y-8">
      {/* Greeting Hero Card */}
      <div className="relative overflow-hidden rounded-2xl border border-portal-border bg-portal-card p-6 sm:p-8 shadow-portal">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#EAE2D3]/[0.06] blur-2xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative h-16 w-16 shrink-0 rounded-full bg-gradient-to-tr from-[#8C7E65] via-[#DFD3BE] to-[#F5F1E8] p-[2px] shadow-glow">
            {student?.avatar_url ? (
              <img
                src={student.avatar_url}
                alt={student.full_name}
                className="h-full w-full rounded-full object-cover bg-portal-card"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-portal-card text-lg font-bold text-portal-text">
                {student?.full_name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)}
              </div>
            )}
          </div>

          <div>
            <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-portal-text">
              {greeting}, {firstName}
            </h1>
            <div className="mt-1.5 flex items-center gap-2 font-mono text-xs text-portal-muted">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                {formattedDate} · {formattedTime}
              </span>
            </div>
            <p className="mt-2 text-sm text-portal-muted">
              One more task done is one less worry later.
            </p>
          </div>
        </div>
      </div>

      {/* UP NEXT Section */}
      <section>
        <div className="mb-3 flex items-center gap-2.5">
          <Clock className="h-3.5 w-3.5 text-portal-faint" />
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-portal-faint">
            Up Next
          </span>
          <div className="h-px flex-1 bg-portal-border" />
        </div>

        <div className="rounded-2xl border border-portal-border bg-portal-card transition-all hover:border-portal-borderStrong">
          <button
            type="button"
            onClick={() => setUpNextOpen((o) => !o)}
            className="flex w-full items-center justify-between p-5 text-left"
          >
            <div className="flex items-center gap-4">
              <div className="badge-obsidian flex h-12 w-12 shrink-0 items-center justify-center rounded-xl">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-portal-muted">Up next</p>
                <p className="mt-0.5 flex items-center gap-2 text-[15px] font-bold text-portal-text">
                  <CalendarCheck className="h-4 w-4 text-portal-text" />
                  <span>
                    {isClassDay
                      ? 'Your next class is today'
                      : `Next class: ${currentBatch?.class_days || 'Sat-Sun'}`}
                  </span>
                </p>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-portal-muted transition-transform duration-300 ease-out-expo ${
                upNextOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Smooth CSS Grid Accordion */}
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out-expo ${
              upNextOpen && currentBatch
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              {currentBatch && (
                <div className="border-t border-portal-border px-5 py-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-portal-cardHover/60 rounded-b-2xl">
                  <div className="flex items-center gap-2 text-portal-muted">
                    <GraduationCap className="h-4 w-4 text-portal-text shrink-0" />
                    <div>
                      <span className="block text-[10px] uppercase text-portal-faint">
                        Course
                      </span>
                      {(() => {
                        const courseUrl = getCourseExternalUrl(currentBatch.course_title);
                        return courseUrl ? (
                          <a
                            href={courseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-portal-text hover:underline underline-offset-4"
                          >
                            <span>{currentBatch.course_title}</span>
                            <ExternalLink className="h-3 w-3 text-portal-muted" />
                          </a>
                        ) : (
                          <span className="font-semibold text-portal-text">
                            {currentBatch.course_title}
                          </span>
                        );
                      })()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-portal-muted">
                    <User className="h-4 w-4 text-zinc-400 shrink-0" />
                    <div>
                      <span className="block text-[10px] uppercase text-portal-faint">
                        Instructor
                      </span>
                      <span className="font-semibold text-portal-text">
                        {currentBatch.instructor_name} · {currentBatch.class_time_short}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-portal-muted">
                    <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
                    <div>
                      <span className="block text-[10px] uppercase text-portal-faint">
                        Campus
                      </span>
                      <span className="font-semibold text-portal-text">
                        {currentBatch.campus}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ATTENDANCE Section */}
      <section>
        <div className="mb-3 flex items-center gap-2.5">
          <CalendarCheck className="h-3.5 w-3.5 text-portal-faint" />
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-portal-faint">
            Attendance
          </span>
          <div className="h-px flex-1 bg-portal-border" />
        </div>

        <Link
          to="/classroom/attendance"
          className="block rounded-2xl border border-portal-border bg-portal-card p-6 transition-all hover:border-portal-borderStrong hover:bg-portal-cardHover"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-portal-accentSoft text-portal-text ring-1 ring-portal-border">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold tracking-tight text-portal-text">
                  {attendanceStats.held}
                </p>
                <p className="text-xs text-portal-muted">Classes held</p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-2xl font-extrabold tracking-tight text-portal-text">
                {attendanceStats.pct}%
              </p>
              <p className="text-xs text-portal-muted">Attendance</p>
            </div>
          </div>

          <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-portal-elevated">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#9E8E72] via-[#DFD3BE] to-[#F5F1E8] transition-all duration-700 ease-out-expo"
              style={{ width: `${Math.min(100, attendanceStats.pct)}%` }}
            />
          </div>

          <p className="mt-3 text-xs font-medium text-portal-muted">
            {attendanceStats.present} present · {attendanceStats.absent} absent
          </p>
        </Link>
      </section>

      {/* SHORTCUTS Section */}
      <section>
        <div className="mb-3 flex items-center gap-2.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-portal-faint">
            Shortcuts
          </span>
          <div className="h-px flex-1 bg-portal-border" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {shortcuts.map(({ label, to, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-portal-border bg-portal-card px-3 py-5 text-center transition-all hover:border-portal-borderStrong hover:bg-portal-cardHover hover:shadow-portal"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-portal-accentSoft text-portal-text ring-1 ring-portal-border transition-transform duration-200 group-hover:scale-110">
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-portal-text">{label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
