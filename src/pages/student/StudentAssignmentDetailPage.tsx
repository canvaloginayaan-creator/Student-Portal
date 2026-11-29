import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  UploadCloud,
  ExternalLink,
  FileCheck,
  AlertCircle,
  CheckCircle2,
  Paperclip,
  Send,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  fetchAssignments,
  fetchStudentSubmissions,
  upsertStudentSubmission,
} from '../../lib/portalApi';
import { uploadPortalFile } from '../../lib/supabase';
import type { Assignment, Submission } from '../../types/portal';

export function StudentAssignmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { student, showToast } = usePortal();

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);

  // Submission form state (when open)
  const [repoUrl, setRepoUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [uploadedFile, setUploadedFile] = useState<{
    url: string;
    name: string;
    size: number;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!student?.id || !id) return;
    setLoading(true);
    Promise.all([fetchAssignments(), fetchStudentSubmissions(student.id)])
      .then(([allAssignments, mySubs]) => {
        const found = allAssignments.find((a) => a.id === id) || null;
        setAssignment(found);
        if (found?.title) {
          document.title = `${found.title} - Bano Qabil`;
        }
        const sub = mySubs.find((s) => s.assignment_id === id) || null;
        setSubmission(sub);
        if (sub) {
          setRepoUrl(sub.repo_url || '');
          setLiveUrl(sub.live_url || '');
          setNotes(sub.notes || '');
          if (sub.file_url && sub.file_name) {
            setUploadedFile({
              url: sub.file_url,
              name: sub.file_name,
              size: sub.file_size || 0,
            });
          }
        }
      })
      .finally(() => setLoading(false));
  }, [id, student?.id]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
        Loading assignment details...
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center">
        <p className="text-sm font-semibold">Assignment not found</p>
        <button
          onClick={() => navigate('/classroom/assignments')}
          className="mt-3 text-xs text-portal-text underline"
        >
          Back to Assignments
        </button>
      </div>
    );
  }

  const dueDate = new Date(assignment.due_at);
  const isDeadlinePassed = dueDate.getTime() < Date.now() && !assignment.allow_late;
  const canSubmit = !isDeadlinePassed;
  const isGraded =
    submission?.status === 'Graded' &&
    submission.marks_obtained !== null &&
    submission.marks_obtained !== undefined;

  const dueFormatted = dueDate.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadPortalFile(file, 'submissions');
      setUploadedFile(res);
      showToast(`Attached "${file.name}"`);
    } catch {
      showToast('Failed to attach file', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student?.id) return;
    if (!repoUrl.trim() && !liveUrl.trim() && !uploadedFile && !notes.trim()) {
      showToast('Please upload a file or provide your repository/deployment link.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const saved = await upsertStudentSubmission({
        assignment_id: assignment.id,
        student_id: student.id,
        repo_url: repoUrl.trim(),
        live_url: liveUrl.trim(),
        notes: notes.trim(),
        file_url: uploadedFile?.url || null,
        file_name: uploadedFile?.name || null,
        file_size: uploadedFile?.size || null,
      });
      setSubmission(saved);
      showToast('Assignment submitted successfully!');
    } catch {
      showToast('Could not submit assignment. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/classroom/assignments')}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-portal-border bg-portal-card text-portal-muted hover:text-portal-text"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex h-11 w-11 items-center justify-center rounded-full badge-obsidian ">
          <Award className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-portal-text">
            {assignment.title}
          </h1>
          <p className="text-xs text-portal-muted">Assignment details</p>
        </div>
      </div>

      {/* Instructor Grade Card (if Graded!) */}
      {isGraded && submission && (
        <div className="rounded-2xl border border-portal-borderStrong bg-gradient-to-r from-white/[0.06] via-zinc-500/[0.03] to-transparent p-6 shadow-portal">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-portal-accentSoft px-3 py-1 text-xs font-bold text-portal-text">
                <Award className="h-3.5 w-3.5" /> Graded by Instructor
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-portal-text">
                {submission.marks_obtained} / {assignment.total_marks} marks{' '}
                <span className="text-base font-semibold text-portal-text">
                  ({Math.round((Number(submission.marks_obtained) / assignment.total_marks) * 100)}%)
                </span>
              </h2>
              {submission.feedback && (
                <p className="mt-2 text-sm text-portal-muted">
                  <strong className="text-portal-text">Feedback:</strong> {submission.feedback}
                </p>
              )}
            </div>
            <span
              className={`rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider ${
                Number(submission.marks_obtained) / assignment.total_marks >= 0.6
                  ? 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30'
              }`}
            >
              {Number(submission.marks_obtained) / assignment.total_marks >= 0.6
                ? 'Pass'
                : 'Below 60%'}
            </span>
          </div>
        </div>
      )}

      {/* Main Instructions Card (matches Screenshot 16) */}
      <div className="rounded-2xl border border-portal-border bg-portal-card p-6 sm:p-7 shadow-portal space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              submission
                ? 'bg-emerald-500/15 text-emerald-500 dark:text-emerald-300 ring-1 ring-emerald-500/30'
                : canSubmit
                ? 'bg-portal-accentSoft text-zinc-900 dark:text-zinc-100 ring-1 ring-zinc-900/15 dark:ring-white/20'
                : 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30'
            }`}
          >
            {submission ? 'Submitted' : canSubmit ? 'Open for Submission' : 'Deadline Passed'}
          </span>
          <span className="text-xs font-medium text-portal-muted">Due {dueFormatted}</span>
        </div>

        <div>
          <h2 className="text-sm font-bold text-portal-text">Instructions</h2>
          <div className="mt-2.5 whitespace-pre-line text-[13.5px] leading-relaxed text-portal-muted">
            {assignment.instructions}
          </div>

          {assignment.reference_url && (
            <a
              href={assignment.reference_url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:underline break-all"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              {assignment.reference_url}
            </a>
          )}

          {assignment.attachment_url && (
            <div className="mt-4">
              <a
                href={assignment.attachment_url}
                target="_blank"
                rel="noreferrer"
                download={assignment.attachment_name || true}
                className="inline-flex items-center gap-2 rounded-xl border border-portal-border bg-portal-cardHover px-3.5 py-2 text-xs font-semibold text-portal-text hover:border-portal-borderStrong"
              >
                <Paperclip className="h-3.5 w-3.5 text-portal-text" />
                Instructor Resource: {assignment.attachment_name || 'Download Attachment'}
              </a>
            </div>
          )}
        </div>

        {assignment.submission_requirements && (
          <div className="border-t border-portal-border pt-4">
            <h3 className="text-sm font-bold text-portal-text">Submission Requirements</h3>
            <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-portal-muted">
              {assignment.submission_requirements}
            </p>
          </div>
        )}

        <div className="border-t border-portal-border pt-3 text-xs font-medium text-portal-faint">
          Total marks: {assignment.total_marks}
        </div>
      </div>

      {/* Submission Card: Open Upload Form OR Final Past-Deadline Card */}
      <div className="rounded-2xl border border-portal-border bg-portal-card p-6 sm:p-7 shadow-portal space-y-5">
        {submission && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-portal-text">Your submission</h2>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Submitted on{' '}
                {new Date(submission.submitted_at).toLocaleString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                })}
              </span>
            </div>

            <div className="space-y-1.5 rounded-xl border border-portal-border bg-portal-bg/60 p-4 text-xs">
              {submission.live_url && (
                <div>
                  <span className="text-portal-faint mr-2">Live URL:</span>
                  <a
                    href={submission.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-zinc-800 dark:text-zinc-200 hover:underline break-all"
                  >
                    {submission.live_url}
                  </a>
                </div>
              )}
              {submission.repo_url && (
                <div>
                  <span className="text-portal-faint mr-2">GitHub Repo:</span>
                  <a
                    href={submission.repo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-zinc-800 dark:text-zinc-200 hover:underline break-all"
                  >
                    {submission.repo_url}
                  </a>
                </div>
              )}
              {submission.file_url && (
                <div className="pt-1">
                  <a
                    href={submission.file_url}
                    target="_blank"
                    rel="noreferrer"
                    download={submission.file_name || true}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-portal-accentSoft px-2.5 py-1.5 font-semibold text-portal-text hover:bg-portal-accentSoft"
                  >
                    <FileCheck className="h-3.5 w-3.5" />
                    Uploaded File: {submission.file_name || 'View Attachment'}
                  </a>
                </div>
              )}
              {submission.notes && (
                <p className="pt-1 text-portal-muted">{submission.notes}</p>
              )}
            </div>
          </div>
        )}

        {canSubmit ? (
          <form onSubmit={handleSubmitWork} className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-portal-text">
                {submission ? 'Update Your Submission' : 'Submit Assignment'}
              </h3>
              <p className="text-xs text-portal-muted mt-0.5">
                Upload project files (ZIP, PDF, code, screenshots) and/or attach your GitHub &amp;
                live deployment links.
              </p>
            </div>

            {/* File Upload Dropzone */}
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-portal-borderStrong bg-portal-bg/50 px-6 py-6 text-center transition hover:border-portal-borderStrong hover:bg-portal-accentSoft/30">
              <UploadCloud className="h-8 w-8 text-portal-text" />
              <span className="mt-2 text-xs font-semibold text-portal-text">
                {uploading
                  ? 'Uploading file...'
                  : uploadedFile
                  ? `Attached: ${uploadedFile.name}`
                  : 'Click to upload file (ZIP, PDF, PNG, GIF, JS, SQL)'}
              </span>
              <span className="mt-1 text-[11px] text-portal-faint">
                {uploadedFile
                  ? `${Math.max(1, Math.round(uploadedFile.size / 1024))} KB · Ready to submit (click to replace)`
                  : 'Supports ZIP archives, PDFs, screenshots, and source files'}
              </span>
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                disabled={uploading}
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-portal-muted">
                  GitHub Repository URL
                </label>
                <input
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/username/project"
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-xs text-portal-text focus:border-zinc-900 dark:focus:border-white/50 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-portal-muted">
                  Live Deployment URL (Vercel / Netlify)
                </label>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://your-project.vercel.app"
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-xs text-portal-text focus:border-zinc-900 dark:focus:border-white/50 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-portal-muted">
                Notes for Instructor (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any notes, credentials, or features you built..."
                className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-xs text-portal-text focus:border-zinc-900 dark:focus:border-white/50 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="inline-flex items-center justify-center gap-2 rounded-xl btn-platinum px-6 py-3 text-xs font-bold  disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting
                ? 'Submitting...'
                : submission
                ? 'Update Submission'
                : 'Submit Assignment'}
            </button>
          </form>
        ) : (
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
            <AlertCircle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-amber-300">
                Deadline passed — submission is final
              </p>
              <p className="mt-1 text-xs text-amber-200/80">
                {submission
                  ? `Your work was submitted. The last date (${dueFormatted}) has passed, so you can't change or resubmit it now.`
                  : `The submission window closed on ${dueFormatted}. Contact your instructor if you require an extension.`}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
