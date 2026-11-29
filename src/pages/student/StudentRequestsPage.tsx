import React, { useEffect, useState } from 'react';
import { ClipboardList, Plus, X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { createChangeRequest, fetchChangeRequests } from '../../lib/portalApi';
import type { ChangeRequest } from '../../types/portal';

export function StudentRequestsPage() {
  const { student, currentBatch, batches, showToast } = usePortal();
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);

  const [requestType, setRequestType] = useState('Campus Change');
  const [requestedValue, setRequestedValue] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!student?.id) return;
    fetchChangeRequests(student.id)
      .then(setRequests)
      .finally(() => setLoading(false));
  }, [student?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student?.id || !requestedValue.trim() || !reason.trim()) return;
    setSubmitting(true);
    try {
      const currentVal =
        requestType === 'Campus Change'
          ? currentBatch?.campus || 'Current Campus'
          : requestType === 'Course Change'
          ? currentBatch?.course_title || 'Current Course'
          : currentBatch?.class_time_short || 'Current Schedule';

      const created = await createChangeRequest({
        student_id: student.id,
        request_type: requestType,
        current_value: currentVal,
        requested_value: requestedValue.trim(),
        reason: reason.trim(),
      });
      setRequests((prev) => [created, ...prev]);
      setRequestedValue('');
      setReason('');
      setOpenModal(false);
      showToast('Change request submitted for faculty review!');
    } catch {
      showToast('Could not submit request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header (matches Screenshot 9) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full badge-obsidian ">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">Requests</h1>
            <p className="text-xs text-portal-muted">
              Requests opened by you or about you will show up here
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpenModal(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-portal-border bg-portal-card px-4 py-2.5 text-xs font-bold text-portal-text transition hover:border-portal-borderStrong hover:bg-portal-cardHover"
        >
          <Plus className="h-4 w-4 text-portal-text" /> Request Course/Campus Change
        </button>
      </div>

      {/* Modal */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-portal-border bg-portal-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-portal-text">
                Request Course / Campus Change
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
              <div>
                <label className="mb-1 block text-xs font-semibold text-portal-muted">
                  Request Type
                </label>
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value)}
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-xs text-portal-text"
                >
                  <option value="Campus Change">Campus Change</option>
                  <option value="Course Change">Course Change</option>
                  <option value="Batch Timing Change">Batch Timing Change</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-portal-muted">
                  Requested {requestType.replace(' Change', '')}
                </label>
                <input
                  type="text"
                  required
                  value={requestedValue}
                  onChange={(e) => setRequestedValue(e.target.value)}
                  placeholder={
                    batches[2]
                      ? `e.g. ${batches[2].course_title} (${batches[2].campus})`
                      : 'e.g. Al Huda Campus / UI/UX Design Track'
                  }
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-sm text-portal-text"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-portal-muted">
                  Reason for Request
                </label>
                <textarea
                  rows={3}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why you need this transfer..."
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
                  className="rounded-xl btn-platinum px-5 py-2 text-xs font-bold "
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
          Loading requests...
        </div>
      ) : requests.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-portal-accentSoft text-portal-text">
            <ClipboardList className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-base font-bold text-portal-text">Nothing here yet</h2>
          <p className="mt-1.5 max-w-xs text-xs text-portal-muted">
            Requests opened about you will show up here.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {requests.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-portal-border bg-portal-card p-5 space-y-2.5 shadow-portal"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-portal-accentSoft px-2.5 py-0.5 text-[10px] font-bold uppercase text-portal-text">
                  {r.request_type}
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                    r.status === 'Approved'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : r.status === 'Rejected'
                      ? 'bg-rose-500/15 text-rose-400'
                      : 'bg-amber-500/15 text-amber-400'
                  }`}
                >
                  {r.status}
                </span>
              </div>
              <p className="text-sm font-bold text-portal-text">
                {r.current_value} → {r.requested_value}
              </p>
              <p className="text-xs text-portal-muted">{r.reason}</p>
              {(() => {
                if (!r.reviewer_notes) return null;
                let normalizedNote = r.reviewer_notes;
                if (
                  r.status === 'Approved' &&
                  /^Request rejected by Academic Coordinator\.$/i.test(normalizedNote.trim())
                ) {
                  normalizedNote = 'Request approved by Academic Coordinator.';
                } else if (
                  r.status === 'Rejected' &&
                  /^Request approved by Academic Coordinator\.$/i.test(normalizedNote.trim())
                ) {
                  normalizedNote = 'Request rejected by Academic Coordinator.';
                }
                return (
                  <div
                    className={`rounded-xl border p-3 text-xs text-portal-text ${
                      r.status === 'Approved'
                        ? 'border-emerald-500/25 bg-emerald-500/10'
                        : r.status === 'Rejected'
                        ? 'border-rose-500/25 bg-rose-500/10'
                        : 'border-portal-borderStrong bg-portal-accentSoft/40'
                    }`}
                  >
                    <strong>Coordinator Note:</strong> {normalizedNote}
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
