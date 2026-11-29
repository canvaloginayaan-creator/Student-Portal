import React, { useEffect, useState } from 'react';
import {
  Users,
  Plus,
  Search,
  KeyRound,
  X,
  GraduationCap,
  Copy,
  Check,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  createBatch,
  fetchAllStudents,
  registerStudent,
  resetStudentPin,
} from '../../lib/portalApi';
import type { StudentProfile } from '../../types/portal';

export function FacultyBatchesPage() {
  const { faculty, batches, refreshBatches, showToast } = usePortal();
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [search, setSearch] = useState('');
  const [selectedBatchFilter, setSelectedBatchFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Enroll new student modal
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollForm, setEnrollForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    gender: 'Male',
    cnic: '',
    area: 'Karachi',
    batch_id: '',
    custom_pin: '',
  });
  const [issuedBanner, setIssuedBanner] = useState<{
    name: string;
    student_id: string;
    pin: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Create batch modal
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchForm, setBatchForm] = useState({
    batch_name: '',
    course_title: '',
    course_code: '',
    campus: 'Anjuman Complex Campus (Sakhi Hasan)',
    class_days: 'Sat-Sun',
    class_time: '6:00 PM - 8:00 PM',
    room: 'Lab 204',
  });

  const loadStudents = () => {
    setLoading(true);
    fetchAllStudents()
      .then(setStudents)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleIssueStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await registerStudent({
        ...enrollForm,
        batch_id: enrollForm.batch_id || batches.find((b) => b.is_active)?.id || null,
        custom_pin: enrollForm.custom_pin || null,
      });
      if (!res.success || !res.student_id || !res.pin) {
        showToast(res.error || 'Could not register student', 'error');
        return;
      }
      setIssuedBanner({
        name: enrollForm.full_name,
        student_id: res.student_id,
        pin: res.pin,
      });
      setEnrollForm({
        full_name: '',
        email: '',
        phone: '',
        gender: 'Male',
        cnic: '',
        area: 'Karachi',
        batch_id: '',
        custom_pin: '',
      });
      setShowEnrollModal(false);
      loadStudents();
      showToast(`Issued Student ID ${res.student_id} & PIN ${res.pin}!`);
    } catch {
      showToast('Failed to register student', 'error');
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createBatch({
        batch_name: batchForm.batch_name,
        course_title: batchForm.course_title,
        course_code: batchForm.course_code || 'BQ-505',
        campus: batchForm.campus,
        class_days: batchForm.class_days,
        class_time: batchForm.class_time,
        class_time_short: `${batchForm.class_days} · ${batchForm.class_time}`,
        start_date: '01 Dec 2026',
        end_date: '30 Apr 2027',
        class_start_card: '05 December 2026',
        status: 'Batch Ongoing',
        instructor_id: faculty?.id || null,
        instructor_name: faculty?.full_name || 'Basit Hussain',
        room: batchForm.room,
        is_active: true,
      });
      await refreshBatches();
      setShowBatchModal(false);
      showToast('New batch created!');
    } catch {
      showToast('Failed to create batch', 'error');
    }
  };

  const handleQuickResetPin = async (student: StudentProfile) => {
    const newPin = window.prompt(
      `Enter a new 4-digit PIN for ${student.full_name} (ID: ${student.student_id}):`,
      '1234'
    );
    if (!newPin) return;
    if (!/^\d{4}$/.test(newPin.trim())) {
      showToast('PIN must be 4 digits', 'error');
      return;
    }
    const res = await resetStudentPin(
      student.student_id,
      'FACULTY_OVERRIDE',
      newPin.trim()
    );
    if (res.success) {
      loadStudents();
      showToast(`Updated PIN for ${student.full_name} to ${newPin.trim()}`);
    } else {
      showToast(res.error || 'Could not update PIN', 'error');
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesBatch =
      selectedBatchFilter === 'all' || s.current_batch_id === selectedBatchFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.full_name.toLowerCase().includes(q) ||
      s.student_id.includes(q) ||
      s.email.toLowerCase().includes(q);
    return matchesBatch && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-md">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">
              Batches &amp; Students
            </h1>
            <p className="text-xs text-portal-muted">
              Manage active batches, student roster, and Student ID + PIN credentials
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setShowBatchModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-portal-border bg-portal-card px-3.5 py-2.5 text-xs font-bold text-portal-text hover:border-portal-borderStrong"
          >
            <GraduationCap className="h-4 w-4 text-cyan-400" /> + New Batch
          </button>
          <button
            type="button"
            onClick={() => setShowEnrollModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/20 hover:brightness-110"
          >
            <Plus className="h-4 w-4" /> Enroll Student (Issue ID &amp; PIN)
          </button>
        </div>
      </div>

      {/* Newly Issued Credentials Banner */}
      {issuedBanner && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs">
          <div>
            <span className="font-bold text-emerald-400">
              ✓ Credentials Issued for {issuedBanner.name}:
            </span>{' '}
            <span className="ml-2 font-mono text-sm font-extrabold text-portal-text">
              Student ID: {issuedBanner.student_id} · PIN: {issuedBanner.pin}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(
                  `Student ID: ${issuedBanner.student_id} | PIN: ${issuedBanner.pin}`
                );
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-3 py-1.5 font-bold text-emerald-300"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Credentials'}
            </button>
            <button
              type="button"
              onClick={() => setIssuedBanner(null)}
              className="text-portal-muted hover:text-portal-text"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Batch Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {batches.map((b) => {
          const count = students.filter((s) => s.current_batch_id === b.id).length;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() =>
                setSelectedBatchFilter((prev) => (prev === b.id ? 'all' : b.id))
              }
              className={`rounded-2xl border p-5 text-left transition ${
                selectedBatchFilter === b.id
                  ? 'border-indigo-500 bg-portal-accentSoft/60 ring-1 ring-indigo-500/40'
                  : 'border-portal-border bg-portal-card hover:border-portal-borderStrong'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    b.is_active
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-slate-500/15 text-portal-muted'
                  }`}
                >
                  {b.status}
                </span>
                <span className="font-mono text-xs font-bold text-indigo-400">
                  {count} students
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-bold text-portal-text">{b.batch_name}</h3>
              <p className="text-xs text-indigo-400 font-semibold mt-0.5">
                {b.course_title}
              </p>
              <p className="mt-2 text-[11px] text-portal-muted">
                {b.campus} · {b.class_time_short}
              </p>
            </button>
          );
        })}
      </div>

      {/* Student Roster Table */}
      <div className="rounded-2xl border border-portal-border bg-portal-card shadow-portal overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-portal-border p-4 sm:px-6">
          <h2 className="text-sm font-bold text-portal-text">
            Registered Students ({filteredStudents.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-portal-faint" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, Student ID, email..."
              className="w-full rounded-xl border border-portal-border bg-portal-bg py-2 pl-9 pr-3 text-xs text-portal-text focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-portal-muted">
            Loading students from Supabase...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-portal-border bg-portal-bg/60 text-[11px] uppercase tracking-wider text-portal-faint">
                <tr>
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-4 py-3.5">Student ID</th>
                  <th className="px-4 py-3.5">4-Digit PIN</th>
                  <th className="px-4 py-3.5">Batch</th>
                  <th className="px-4 py-3.5">Contact</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-portal-border">
                {filteredStudents.map((st) => {
                  const b = batches.find((x) => x.id === st.current_batch_id);
                  return (
                    <tr key={st.id} className="hover:bg-portal-cardHover/60">
                      <td className="px-6 py-4">
                        <div className="font-bold text-portal-text">{st.full_name}</div>
                        <div className="text-[11px] text-portal-faint">
                          {st.area || 'Karachi'}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-lg bg-portal-accentSoft px-2.5 py-1 font-mono font-bold text-indigo-400">
                          {st.student_id}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-mono font-semibold text-emerald-400">
                        {st.pin_display || '••••'}
                      </td>
                      <td className="px-4 py-4 text-portal-muted">
                        {b?.batch_name || 'Unassigned'}
                      </td>
                      <td className="px-4 py-4 text-portal-muted">
                        <div>{st.email}</div>
                        <div className="font-mono text-[11px] text-portal-faint">
                          {st.phone || '—'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleQuickResetPin(st)}
                          className="inline-flex items-center gap-1 rounded-lg border border-portal-border bg-portal-bg px-2.5 py-1.5 text-[11px] font-semibold text-portal-text hover:border-indigo-500/40"
                        >
                          <KeyRound className="h-3 w-3 text-indigo-400" /> Reset PIN
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Enroll New Student Modal */}
      {showEnrollModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-portal-border bg-portal-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-portal-text">
                Enroll Student &amp; Issue ID + PIN
              </h2>
              <button
                type="button"
                onClick={() => setShowEnrollModal(false)}
                className="rounded-lg p-1 text-portal-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleIssueStudent} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={enrollForm.full_name}
                    onChange={(e) =>
                      setEnrollForm({ ...enrollForm, full_name: e.target.value })
                    }
                    placeholder="Student full name"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">Email *</label>
                  <input
                    type="email"
                    required
                    value={enrollForm.email}
                    onChange={(e) => setEnrollForm({ ...enrollForm, email: e.target.value })}
                    placeholder="student@gmail.com"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">Phone</label>
                  <input
                    type="text"
                    value={enrollForm.phone}
                    onChange={(e) => setEnrollForm({ ...enrollForm, phone: e.target.value })}
                    placeholder="+923001234567"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    4-Digit PIN (Blank = Auto)
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={enrollForm.custom_pin}
                    onChange={(e) =>
                      setEnrollForm({
                        ...enrollForm,
                        custom_pin: e.target.value.replace(/\D/g, ''),
                      })
                    }
                    placeholder="Auto-generate"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 font-mono text-portal-text"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-portal-muted">Batch</label>
                <select
                  value={enrollForm.batch_id}
                  onChange={(e) => setEnrollForm({ ...enrollForm, batch_id: e.target.value })}
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                >
                  {batches
                    .filter((b) => b.is_active)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.batch_name} — {b.course_title}
                      </option>
                    ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="rounded-xl border border-portal-border px-4 py-2 font-semibold text-portal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white hover:bg-indigo-500"
                >
                  Generate Student ID &amp; PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Batch Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-portal-border bg-portal-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-portal-text">
                Create New Class Batch
              </h2>
              <button
                type="button"
                onClick={() => setShowBatchModal(false)}
                className="rounded-lg p-1 text-portal-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateBatch} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-portal-muted">
                  Batch Name *
                </label>
                <input
                  type="text"
                  required
                  value={batchForm.batch_name}
                  onChange={(e) =>
                    setBatchForm({ ...batchForm, batch_name: e.target.value })
                  }
                  placeholder="e.g. BanoQabil 6.0 Winter Cohort"
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Course Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={batchForm.course_title}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, course_title: e.target.value })
                    }
                    placeholder="Full-Stack Next.js & AI"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">Campus</label>
                  <input
                    type="text"
                    value={batchForm.campus}
                    onChange={(e) => setBatchForm({ ...batchForm, campus: e.target.value })}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Class Days
                  </label>
                  <input
                    type="text"
                    value={batchForm.class_days}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, class_days: e.target.value })
                    }
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Class Time
                  </label>
                  <input
                    type="text"
                    value={batchForm.class_time}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, class_time: e.target.value })
                    }
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBatchModal(false)}
                  className="rounded-xl border border-portal-border px-4 py-2 font-semibold text-portal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white hover:bg-indigo-500"
                >
                  Create Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
