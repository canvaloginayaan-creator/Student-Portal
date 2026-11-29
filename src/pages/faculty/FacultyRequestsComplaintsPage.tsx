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
    const response = (replyText[c.id] ?? c.faculty_response ?? '').trim();
    const updated = await respondToComplaint(
      c.id,
      status,
      response || 'Reviewed and addressed by Faculty Office.'
    );
    setComplaints((prev) =>
      prev.map((item) => (item.id === c.id ? { ...item, ...updated } : item))
    );
    showToast(`Complaint marked ${status}`);
  };

  const handleDecision = async (r: ChangeRequest, status: 'Approved' | 'Rejected') => {
    const notes = (reqNotes[r.id] ?? r.reviewer_notes ?? '').trim();
    const updated = await reviewChangeRequest(
      r.id,
      status,
      notes || `Request ${status.toLowerCase()} by Academic Coordinator.`
    );
    setRequests((prev) =>
      prev.map((item) => (item.id === r.id ? { ...item, ...updated } : item))
    );
    showToast(`Change request ${status}!`);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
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
          requests.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-portal-border bg-portal-card p-5 space-y-3 shadow-portal text-xs"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-portal-text">
                    {r.student?.full_name || 'Student'}
                  </span>{' '}
                  <span className="font-mono text-indigo-400">
                    #{r.student?.student_id}
                  </span>{' '}
                  · <span className="text-cyan-400 font-semibold">{r.request_type}</span>
                </div>
                <span className="rounded-full bg-portal-accentSoft px-3 py-0.5 font-bold text-indigo-400">
                  {r.status}
                </span>
              </div>
              <p className="font-bold text-portal-text">
                {r.current_value} → {r.requested_value}
              </p>
              <p className="text-portal-muted">{r.reason}</p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  type="text"
                  value={reqNotes[r.id] ?? r.reviewer_notes ?? ''}
                  onChange={(e) =>
                    setReqNotes((prev) => ({ ...prev, [r.id]: e.target.value }))
                  }
                  placeholder="Add coordinator remarks..."
                  className="flex-1 rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                />
                <button
                  type="button"
                  onClick={() => handleDecision(r, 'Approved')}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 font-bold text-white"
                >
                  <Check className="h-3.5 w-3.5" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision(r, 'Rejected')}
                  className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-2 font-bold text-white"
                >
                  <X className="h-3.5 w-3.5" /> Reject
                </button>
              </div>
            </div>
          ))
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
          complaints.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-portal-border bg-portal-card p-5 space-y-3 shadow-portal text-xs"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-portal-text">
                    {c.student?.full_name || 'Student'}
                  </span>{' '}
                  <span className="font-mono text-indigo-400">
                    #{c.student?.student_id}
                  </span>{' '}
                  · <span className="text-amber-400 font-semibold">{c.category}</span>
                </div>
                <span className="rounded-full bg-portal-accentSoft px-3 py-0.5 font-bold text-indigo-400">
                  {c.status}
                </span>
              </div>
              <p className="font-bold text-portal-text">{c.subject}</p>
              <p className="text-portal-muted">{c.description}</p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <input
                  type="text"
                  value={replyText[c.id] ?? c.faculty_response ?? ''}
                  onChange={(e) =>
                    setReplyText((prev) => ({ ...prev, [c.id]: e.target.value }))
                  }
                  placeholder="Write official faculty response..."
                  className="flex-1 rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                />
                <button
                  type="button"
                  onClick={() => handleResolveComplaint(c, 'In Review')}
                  className="rounded-xl border border-amber-500/30 bg-amber-500/15 px-3.5 py-2 font-bold text-amber-400"
                >
                  Mark In Review
                </button>
                <button
                  type="button"
                  onClick={() => handleResolveComplaint(c, 'Resolved')}
                  className="rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white"
                >
                  Resolve &amp; Reply
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
