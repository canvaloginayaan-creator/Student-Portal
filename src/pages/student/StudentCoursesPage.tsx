import React, { useEffect, useState } from 'react';
import { BookOpen, MonitorPlay, ExternalLink } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { fetchStudentEnrollments } from '../../lib/portalApi';
import { getCourseExternalUrl } from '../../lib/portalUrls';
import type { Enrollment } from '../../types/portal';

export function StudentCoursesPage() {
  const { student } = usePortal();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student?.id) return;
    fetchStudentEnrollments(student.id)
      .then(setEnrollments)
      .finally(() => setLoading(false));
  }, [student?.id]);

  return (
    <div className="space-y-6">
      {/* Header (matches Screenshot 4) */}
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full badge-obsidian ">
          <BookOpen className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">Courses</h1>
          <p className="text-xs text-portal-muted">Your enrolled batches and progress</p>
        </div>
      </div>

      <div className="space-y-3">
        <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-portal-faint">
          Active &amp; Past Batches
        </span>

        {loading ? (
          <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
            Loading courses...
          </div>
        ) : (
          <div className="space-y-4">
            {enrollments.map((en) => {
              const b = en.batch;
              if (!b) return null;
              const isFailed = en.enrollment_status === 'Failed' || en.grade === 'FAIL';

              return (
                <div
                  key={en.id}
                  className={`rounded-2xl border border-portal-border border-l-4 ${
                    isFailed ? 'border-l-rose-500' : 'border-l-zinc-900 dark:border-l-white'
                  } bg-portal-card p-6 shadow-portal`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        isFailed
                          ? 'bg-rose-500/15 text-rose-400'
                          : 'bg-portal-accentSoft text-portal-text'
                      }`}
                    >
                      <BookOpen className="h-5 w-5" />
                    </div>

                    <div className="flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-base font-bold text-portal-text">
                          {b.batch_name}
                        </h2>
                        <span
                          className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                            isFailed
                              ? 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30'
                              : 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                          }`}
                        >
                          {en.enrollment_status}
                        </span>
                      </div>

                      <p className="text-xs text-portal-muted">
                        {b.start_date} – {b.end_date} · {b.status}
                      </p>
                      <p className="text-xs text-portal-muted">
                        {(() => {
                          const courseUrl = getCourseExternalUrl(b.course_title);
                          return courseUrl ? (
                            <a
                              href={courseUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-portal-text hover:underline underline-offset-4"
                            >
                              <span>{b.course_title}</span>
                              <ExternalLink className="h-3 w-3 text-portal-muted" />
                            </a>
                          ) : (
                            <span>{b.course_title}</span>
                          );
                        })()}
                        {b.course_code ? ` · ${b.course_code}` : ''} · {b.campus} ·{' '}
                        {b.class_time_short}
                      </p>

                      <div className="flex items-center gap-1.5 pt-1 text-xs text-portal-muted">
                        <MonitorPlay className="h-3.5 w-3.5 text-portal-faint" />
                        <span>{b.instructor_name}</span>
                      </div>

                      {(en.grade || en.score !== null && en.score !== undefined) && (
                        <p className="pt-2 text-xs font-bold text-portal-text">
                          {en.grade && <span className="mr-3">Grade: {en.grade}</span>}
                          {en.score !== null && en.score !== undefined && (
                            <span>Score: {en.score}</span>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
