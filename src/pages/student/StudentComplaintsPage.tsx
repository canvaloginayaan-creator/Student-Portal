import React, { useEffect, useState } from 'react';
import { Megaphone, Plus, X, MessageSquareReply } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { createComplaint, fetchComplaints } from '../../lib/portalApi';
import type { Complaint } from '../../types/portal';

export function StudentComplaintsPage() {
  const { student, showToast } = usePortal();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);

  const [category, setCategory] = useState('Academic');
  const [priority, setPriority] = useState('Medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!student?.id) return;
    fetchComplaints(student.id)
      .then(setComplaints)
      .finally(() => setLoading(false));
  }, [student?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student?.id || !subject.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      const created = await createComplaint({
        student_id: student.id,
        category,
        priority,
        subject: subject.trim(),
        description: description.trim(),
      });
      setComplaints((prev) => [created, ...prev]);
      setSubject('');
      setDescription('');
      setOpenModal(false);
      showToast('Complaint submitted! Track its status right here.');
    } catch {
      showToast('Could not submit complaint', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header (matches Screenshot 5) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
            <Megaphone className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">Complaints</h1>
            <p className="text-xs text-portal-muted">
              Raise an issue and track its status here
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpenModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> New Complaint
        </button>
      </div>

      {/* Modal */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-portal-border bg-portal-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-portal-text">
                Raise a New Complaint
              </h2>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="rounded-lg p-1 text-portal-muted hover:bg-portal-bg"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-portal-muted">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2.5 text-xs text-portal-text"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Lab / Campus Facility">Lab / Campus Facility</option>
                    <option value="Attendance Issue">Attendance Issue</option>
                    <option value="Portal / Technical">Portal / Technical</option>
                    <option value="Fee / Deposit">Fee / Deposit</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-portal-muted">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2.5 text-xs text-portal-text"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-portal-muted">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of the issue"
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-sm text-portal-text"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-portal-muted">
                  Details
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide details so faculty/administration can resolve it promptly..."
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-sm text-portal-text"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="rounded-xl border border-portal-border px-4 py-2 text-xs font-semibold text-portal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  {submitting ? 'Submitting...' : 'Submit Complaint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
          Loading complaints...
        </div>
      ) : complaints.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-portal-accentSoft text-indigo-400">
            <Megaphone className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-base font-bold text-portal-text">Nothing here yet</h2>
          <p className="mt-1.5 max-w-xs text-xs text-portal-muted">
            Raise a complaint any time and we&apos;ll track its status right here.
          </p>
          <button
            type="button"
            onClick={() => setOpenModal(true)}
            className="mt-5 rounded-xl border border-portal-border bg-portal-card px-5 py-2.5 text-xs font-bold text-portal-text hover:border-portal-borderStrong hover:bg-portal-cardHover"
          >
            New Complaint
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {complaints.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-portal-border bg-portal-card p-5 space-y-3 shadow-portal"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-portal-accentSoft px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-400">
                    {c.category}
                  </span>
                  <span className="text-xs text-portal-faint">
                    {new Date(c.created_at).toLocaleDateString('en-GB')}
                  </span>
                </div>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                    c.status === 'Resolved'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : c.status === 'In Review'
                      ? 'bg-amber-500/15 text-amber-400'
                      : 'bg-indigo-500/15 text-indigo-400'
                  }`}
                >
                  {c.status}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-portal-text">{c.subject}</h3>
                <p className="mt-1 text-xs text-portal-muted">{c.description}</p>
              </div>

              {c.faculty_response && (
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-cyan-400 mb-1">
                    <MessageSquareReply className="h-3.5 w-3.5" /> Official Faculty Response
                  </div>
                  <p className="text-portal-text">{c.faculty_response}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
