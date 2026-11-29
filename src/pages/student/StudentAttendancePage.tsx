import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { fetchAttendanceForBatch } from '../../lib/portalApi';
import type { AttendanceRecord, AttendanceSession } from '../../types/portal';

export function StudentAttendancePage() {
  const navigate = useNavigate();
  const { student, currentBatch } = usePortal();
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [recordMap, setRecordMap] = useState<Record<string, AttendanceRecord['status']>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentBatch?.id || !student?.id) return;
    setLoading(true);
    fetchAttendanceForBatch(currentBatch.id)
      .then(({ sessions: sList, records }) => {
        setSessions(sList);
        const map: Record<string, AttendanceRecord['status']> = {};
        records
          .filter((r) => r.student_id === student.id)
          .forEach((r) => {
            map[r.session_id] = r.status;
          });
        setRecordMap(map);
      })
      .finally(() => setLoading(false));
  }, [currentBatch?.id, student?.id]);

  const recordedCount = Object.keys(recordMap).length;
  const presentCount = Object.values(recordMap).filter((s) => s !== 'Absent').length;
  const absentCount = Object.values(recordMap).filter((s) => s === 'Absent').length;
  const pct =
    recordedCount > 0 ? Math.round((presentCount / recordedCount) * 100) : 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/classroom')}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-portal-border bg-portal-card text-portal-muted hover:text-portal-text"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-emerald-500 text-white shadow-md">
          <CalendarCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">Attendance</h1>
          <p className="text-xs text-portal-muted">
            {currentBatch?.batch_name || 'Your class attendance register'}
          </p>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-3xl font-extrabold text-portal-text">{pct}%</p>
            <p className="text-xs text-portal-muted">
              Overall Attendance · Minimum required: 75%
            </p>
          </div>
          <div className="flex gap-3 text-xs">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-center">
              <p className="text-base font-extrabold text-emerald-400">{presentCount}</p>
              <p className="text-[11px] text-portal-muted">Present</p>
            </div>
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-center">
              <p className="text-base font-extrabold text-rose-400">{absentCount}</p>
              <p className="text-[11px] text-portal-muted">Absent</p>
            </div>
            <div className="rounded-xl border border-portal-border bg-portal-bg/60 px-4 py-2.5 text-center">
              <p className="text-base font-extrabold text-portal-text">
                {recordedCount || sessions.length}
              </p>
              <p className="text-[11px] text-portal-muted">Classes Held</p>
            </div>
          </div>
        </div>

        <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400"
            style={{ width: `${Math.min(100, pct)}%` }}
          />
        </div>
      </div>

      {/* Session-by-Session Log */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-portal-text">Session History</h2>
        {loading ? (
          <div className="rounded-2xl border border-portal-border bg-portal-card p-8 text-center text-sm text-portal-muted">
            Loading attendance records...
          </div>
        ) : (
          sessions.map((s) => {
            const st = recordMap[s.id] || 'Present';
            return (
              <div
                key={s.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-portal-border bg-portal-card px-5 py-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-portal-accentSoft font-mono text-xs font-bold text-indigo-400">
                    #{s.session_number}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-portal-text">{s.topic}</p>
                    <p className="text-xs text-portal-muted">
                      {new Date(s.session_date).toLocaleDateString('en-GB', {
                        weekday: 'short',
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      · {s.room || 'Lab 204'}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    st === 'Absent'
                      ? 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30'
                      : st === 'Late'
                      ? 'bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30'
                      : 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                  }`}
                >
                  {st === 'Absent' ? (
                    <XCircle className="h-3.5 w-3.5" />
                  ) : st === 'Late' ? (
                    <Clock className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {st}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
