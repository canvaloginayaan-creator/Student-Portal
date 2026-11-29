import React, { useEffect, useState } from 'react';
import { CalendarCheck2, CheckCheck, Save } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  fetchAllStudents,
  fetchAttendanceForBatch,
  recordAttendanceSession,
} from '../../lib/portalApi';
import type { AttendanceSession, StudentProfile } from '../../types/portal';

export function FacultyAttendancePage() {
  const { faculty, batches, showToast } = usePortal();
  const activeBatches = batches.filter((b) => b.is_active);
  const [batchId, setBatchId] = useState<string>('');
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [topic, setTopic] = useState('');
  const [sessionDate, setSessionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [room, setRoom] = useState('Lab 204');
  const [statuses, setStatuses] = useState<
    Record<string, 'Present' | 'Absent' | 'Late'>
  >({});
  const [saving, setSaving] = useState(false);

  const resolvedBatchId = batchId || activeBatches[0]?.id || batches[0]?.id || '';

  useEffect(() => {
    if (!resolvedBatchId) return;
    Promise.all([
      fetchAllStudents(),
      fetchAttendanceForBatch(resolvedBatchId),
    ]).then(([allSt, att]) => {
      const enrolled = allSt.filter((s) => s.current_batch_id === resolvedBatchId);
      setStudents(enrolled);
      setSessions(att.sessions);
      const map: Record<string, 'Present' | 'Absent' | 'Late'> = {};
      enrolled.forEach((s) => {
        map[s.id] = 'Present';
      });
      setStatuses(map);
    });
  }, [resolvedBatchId]);

  const handleSaveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedBatchId || !topic.trim()) return;
    setSaving(true);
    try {
      const nextNum =
        sessions.length > 0
          ? Math.max(...sessions.map((s) => s.session_number)) + 1
          : 1;
      const created = await recordAttendanceSession({
        batch_id: resolvedBatchId,
        session_number: nextNum,
        session_date: sessionDate,
        topic: topic.trim(),
        room,
        marked_by: faculty?.id || '',
        statuses: students.map((st) => ({
          student_id: st.id,
          status: statuses[st.id] || 'Present',
        })),
      });
      setSessions((prev) => [created, ...prev]);
      setTopic('');
      showToast(`Session #${nextNum} attendance logged to Supabase!`);
    } catch {
      showToast('Failed to save attendance session', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-emerald-500 text-white shadow-md">
            <CalendarCheck2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">
              Attendance Register
            </h1>
            <p className="text-xs text-portal-muted">
              Sign the class register — updates student attendance bars immediately
            </p>
          </div>
        </div>

        <select
          value={resolvedBatchId}
          onChange={(e) => setBatchId(e.target.value)}
          className="rounded-xl border border-portal-border bg-portal-card px-3.5 py-2 text-xs font-bold text-portal-text"
        >
          {activeBatches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.batch_name} — {b.course_title}
            </option>
          ))}
        </select>
      </div>

      {/* Sign Today's Register Card */}
      <form
        onSubmit={handleSaveSession}
        className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-portal-text">
            Log New Class Session (#
            {sessions.length > 0
              ? Math.max(...sessions.map((s) => s.session_number)) + 1
              : 1}
            )
          </h2>
          <button
            type="button"
            onClick={() => {
              const allPresent: Record<string, 'Present' | 'Absent' | 'Late'> = {};
              students.forEach((s) => {
                allPresent[s.id] = 'Present';
              });
              setStatuses(allPresent);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-400"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark All Present
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className="sm:col-span-2">
            <label className="mb-1 block font-semibold text-portal-muted">
              Lecture Topic Covered *
            </label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Custom Hooks, Context API & Supabase Auth"
              className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-portal-text"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-portal-muted">Date</label>
            <input
              type="date"
              required
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2.5 text-portal-text"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-portal-muted">Room / Lab</label>
            <input
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2.5 text-portal-text"
            />
          </div>
        </div>

        {/* Student Roll Call */}
        <div className="divide-y divide-portal-border rounded-xl border border-portal-border bg-portal-bg/40">
          {students.map((st) => {
            const cur = statuses[st.id] || 'Present';
            return (
              <div
                key={st.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-bold text-portal-text">{st.full_name}</span>
                  <span className="ml-2 font-mono text-indigo-400">#{st.student_id}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {(['Present', 'Late', 'Absent'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setStatuses((prev) => ({ ...prev, [st.id]: opt }))
                      }
                      className={`rounded-lg px-3 py-1 text-[11px] font-bold transition ${
                        cur === opt
                          ? opt === 'Present'
                            ? 'bg-emerald-500 text-white'
                            : opt === 'Late'
                            ? 'bg-amber-500 text-white'
                            : 'bg-rose-500 text-white'
                          : 'border border-portal-border bg-portal-card text-portal-muted'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg hover:brightness-110 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving Register...' : 'Sign & Save Attendance Register'}
          </button>
        </div>
      </form>

      {/* Past Sessions */}
      <div className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-3">
        <h3 className="text-sm font-bold text-portal-text">
          Logged Sessions History ({sessions.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between rounded-xl border border-portal-border bg-portal-bg/50 px-4 py-3 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-bold text-portal-text">
                  #{s.session_number} · {s.topic}
                </p>
                <p className="text-[11px] text-portal-faint">
                  {s.session_date} · {s.room}
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                Logged
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
