import React, { useEffect, useState } from 'react';
import { Inbox, Check, X } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  fetchChangeRequests,
  fetchComplaints,
  respondToComplaint,
  reviewChangeRequest,
} from '../../lib/portalApi';
import type { ChangeRequest, Complaint } from '../../types/portal';

function isAutoRequestNote(note?: string | null): boolean {
  if (!note) return true;
  return /^Request (approved|rejected|pending) by Academic Coordinator\.$/i.test(
    note.trim()
  );
}

function isAutoComplaintNote(note?: string | null): boolean {
  if (!note) return true;
  return /^(Reviewed and addressed|Marked in review) by Faculty Office\.$/i.test(
    note.trim()
  );
}

export function FacultyRequestsComplaintsPage() {
  const { showToast } = usePortal();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [requests, setRequests] = useState<ChangeRequest[]>([]);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [reqNotes, setReqNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([fetchComplaints(), fetchChangeRequests()]).then(([c, r]) => {
      setComplaints(c);
      setRequests(r);
    });
  }, []);

  const handleResolveComplaint = async (c: Complaint, status: string) => {
    const customTyped =
      replyText[c.id] !== undefined
        ? replyText[c.id].trim()
        : !isAutoComplaintNote(c.faculty_response)
        ? (c.faculty_response || '').trim()
        : '';

    const defaultNote =
      status === 'In Review'
        ? 'Marked in review by Faculty Office.'
        : 'Reviewed and addressed by Faculty Office.';

    const updated = await respondToComplaint(c.id, status, customTyped || defaultNote);
    setComplaints((prev) =>
      prev.map((item) => (item.id === c.id ? { ...item, ...updated } : item))
    );
    showToast(`Complaint marked ${status}`);
  };

  const handleDecision = async (r: ChangeRequest, status: 'Approved' | 'Rejected') => {
    const customTyped =
      reqNotes[r.id] !== undefined
        ? reqNotes[r.id].trim()
        : !isAutoRequestNote(r.reviewer_notes)
        ? (r.reviewer_notes || '').trim()
        : '';

    const finalNotes =
      customTyped || `Request ${status.toLowerCase()} by Academic Coordinator.`;

    const updated = await reviewChangeRequest(r.id, status, finalNotes);
    setRequests((prev) =>
      prev.map((item) => (item.id === r.id ? { ...item, ...updated } : item))
    );
    if (!customTyped) {
      setReqNotes((prev) => {
        const next = { ...prev };
        delete next[r.id];
        return next;
      });
    }
    showToast(`Change request ${status}!`);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full badge-obsidian ">
          <Inbox className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">
            Student Requests &amp; Complaints
          </h1>
          <p className="text-xs text-portal-muted">
            Review campus/course transfer requests and respond to student complaints
          </p>
        </div>
      </div>

      {/* Course / Campus Change Requests */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-portal-text">
          Course &amp; Campus Change Requests ({requests.length})
        </h2>
        {requests.length === 0 ? (
          <div className="rounded-2xl border border-portal-border bg-portal-card p-8 text-center text-xs text-portal-muted">
            No pending student transfer requests right now.
          </div>
        ) : (
          requests.map((r) => {
            const inputValue =
              reqNotes[r.id] !== undefined
                ? reqNotes[r.id]
                : isAutoRequestNote(r.reviewer_notes)
                ? ''
                : r.reviewer_notes || '';

            return (
              <div
                key={r.id}
                className="rounded-2xl border border-portal-border bg-portal-card p-5 space-y-3 shadow-portal text-xs"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-portal-text">
                      {r.student?.full_name || 'Student'}
                    </span>{' '}
                    <span className="font-mono text-portal-text">
                      #{r.student?.student_id}
                    </span>{' '}
                    · <span className="text-portal-text font-semibold">{r.request_type}</span>
                  </div>
                  <span
                    className={`rounded-full px-3 py-0.5 font-bold ${
                      r.status === 'Approved'
                        ? 'bg-emerald-500/15 text-emerald-500 dark:text-emerald-400'
                        : r.status === 'Rejected'
                        ? 'bg-rose-500/15 text-rose-500 dark:text-rose-400'
                        : 'bg-amber-500/15 text-amber-500 dark:text-amber-400'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
                <p className="font-bold text-portal-text">
                  {r.current_value} → {r.requested_value}
                </p>
                <p className="text-portal-muted">{r.reason}</p>

                {r.reviewer_notes && (
                  <p className="text-[11px] text-portal-muted">
                    Current note: <span className="text-portal-text">{r.reviewer_notes}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) =>
                      setReqNotes((prev) => ({ ...prev, [r.id]: e.target.value }))
                    }
                    placeholder="Add custom coordinator remarks (optional)..."
                    className="flex-1 rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                  <button
                    type="button"
                    onClick={() => handleDecision(r, 'Approved')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 font-bold text-white hover:bg-emerald-500"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision(r, 'Rejected')}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-2 font-bold text-white hover:bg-rose-500"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Complaints */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-portal-text">
          Student Complaints ({complaints.length})
        </h2>
        {complaints.length === 0 ? (
          <div className="rounded-2xl border border-portal-border bg-portal-card p-8 text-center text-xs text-portal-muted">
            No student complaints filed yet.
          </div>
        ) : (
          complaints.map((c) => {
            const inputValue =
              replyText[c.id] !== undefined
                ? replyText[c.id]
                : isAutoComplaintNote(c.faculty_response)
                ? ''
                : c.faculty_response || '';

            return (
              <div
                key={c.id}
                className="rounded-2xl border border-portal-border bg-portal-card p-5 space-y-3 shadow-portal text-xs"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-portal-text">
                      {c.student?.full_name || 'Student'}
                    </span>{' '}
                    <span className="font-mono text-portal-text">
                      #{c.student?.student_id}
                    </span>{' '}
                    · <span className="text-amber-500 dark:text-amber-400 font-semibold">{c.category}</span>
                  </div>
                  <span className="rounded-full bg-portal-accentSoft px-3 py-0.5 font-bold text-portal-text">
                    {c.status}
                  </span>
                </div>
                <p className="font-bold text-portal-text">{c.subject}</p>
                <p className="text-portal-muted">{c.description}</p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) =>
                      setReplyText((prev) => ({ ...prev, [c.id]: e.target.value }))
                    }
                    placeholder="Write official faculty response..."
                    className="flex-1 rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                  <button
                    type="button"
                    onClick={() => handleResolveComplaint(c, 'In Review')}
                    className="rounded-xl border border-amber-500/30 bg-amber-500/15 px-3.5 py-2 font-bold text-amber-500 dark:text-amber-400"
                  >
                    Mark In Review
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResolveComplaint(c, 'Resolved')}
                    className="rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-500"
                  >
                    Resolve &amp; Reply
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
