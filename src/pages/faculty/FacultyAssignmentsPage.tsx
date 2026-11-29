import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FileCheck2,
  Plus,
  X,
  UploadCloud,
  ExternalLink,
  FileCheck,
  Award,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  createAssignment,
  deleteAssignment,
  fetchAllSubmissions,
  fetchAssignments,
  gradeSubmission,
} from '../../lib/portalApi';
import { uploadPortalFile } from '../../lib/supabase';
import type { Assignment, Submission } from '../../types/portal';

export function FacultyAssignmentsPage() {
  const [searchParams] = useSearchParams();
  const { faculty, batches, showToast } = usePortal();

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('');
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  // Grading inputs per submission
  const [gradeInputs, setGradeInputs] = useState<
    Record<string, { marks: string; feedback: string; saving?: boolean }>
  >({});

  // Create Assignment Modal
  const [showCreate, setShowCreate] = useState(false);
  const [uploadingResource, setUploadingResource] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    batch_id: '',
    code_label: 'A11',
    category: 'ASSIGNMENT',
    title: '',
    instructions: '',
    submission_requirements: '- Upload ZIP/PDF file\n- GitHub Repository URL\n- Vercel Live URL',
    reference_url: '',
    total_marks: 20,
    due_at: '2026-12-28T23:59',
    allow_late: true,
    attachment_url: '',
    attachment_name: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [aList, sList] = await Promise.all([
        fetchAssignments(),
        fetchAllSubmissions(),
      ]);
      setAssignments(aList);
      setSubmissions(sList);

      const paramId = searchParams.get('assignment');
      const targetId =
        paramId && aList.some((a) => a.id === paramId)
          ? paramId
          : selectedAssignmentId || aList[0]?.id || '';
      setSelectedAssignmentId(targetId);

      const map: Record<string, { marks: string; feedback: string }> = {};
      sList.forEach((s) => {
        map[s.id] = {
          marks:
            s.marks_obtained !== null && s.marks_obtained !== undefined
              ? String(s.marks_obtained)
              : '',
          feedback: s.feedback || '',
        };
      });
      setGradeInputs(map);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResource(true);
    try {
      const uploaded = await uploadPortalFile(file, 'attachments');
      setForm((prev) => ({
        ...prev,
        attachment_url: uploaded.url,
        attachment_name: uploaded.name,
      }));
      showToast(`Attached "${uploaded.name}"`);
    } catch {
      showToast('Attachment upload failed', 'error');
    } finally {
      setUploadingResource(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetBatch =
      form.batch_id || batches.find((b) => b.is_active)?.id || batches[0]?.id;
    if (!targetBatch) return;

    setCreating(true);
    try {
      const created = await createAssignment(
        {
          batch_id: targetBatch,
          code_label: form.code_label || `A${assignments.length + 1}`,
          category: form.category,
          title: form.title.trim(),
          instructions: form.instructions.trim(),
          submission_requirements: form.submission_requirements.trim(),
          reference_url: form.reference_url.trim() || null,
          attachment_url: form.attachment_url || null,
          attachment_name: form.attachment_name || null,
          total_marks: Number(form.total_marks) || 10,
          due_at: new Date(form.due_at).toISOString(),
          allow_late: form.allow_late,
          created_by: faculty?.id || null,
        },
        true
      );
      setAssignments((prev) => [created, ...prev]);
      setSelectedAssignmentId(created.id);
      setShowCreate(false);
      setForm({
        ...form,
        title: '',
        instructions: '',
        reference_url: '',
        attachment_url: '',
        attachment_name: '',
      });
      showToast('Assignment published & students notified!');
    } catch {
      showToast('Failed to publish assignment', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleSaveGrade = async (sub: Submission, assignment: Assignment) => {
    const draft = gradeInputs[sub.id] || { marks: '', feedback: '' };
    const marksNum = Number(draft.marks);
    if (draft.marks === '' || Number.isNaN(marksNum) || marksNum < 0 || marksNum > assignment.total_marks) {
      showToast(`Enter valid marks between 0 and ${assignment.total_marks}`, 'error');
      return;
    }

    setGradeInputs((prev) => ({
      ...prev,
      [sub.id]: { ...draft, saving: true },
    }));

    try {
      const updated = await gradeSubmission({
        submission_id: sub.id,
        marks_obtained: marksNum,
        feedback: draft.feedback.trim(),
        faculty_id: faculty?.id || '',
        assignment_title: assignment.title,
        total_marks: assignment.total_marks,
        student_id: sub.student_id,
      });

      setSubmissions((prev) =>
        prev.map((item) => (item.id === sub.id ? { ...item, ...updated } : item))
      );
      showToast(
        `Graded ${sub.student?.full_name || 'Student'}: ${marksNum}/${assignment.total_marks}!`
      );
    } catch {
      showToast('Could not save grade', 'error');
    } finally {
      setGradeInputs((prev) => ({
        ...prev,
        [sub.id]: { ...draft, saving: false },
      }));
    }
  };

  const handleDeleteAssignment = async (a: Assignment) => {
    if (!window.confirm(`Delete assignment "${a.title}"?`)) return;
    await deleteAssignment(a.id);
    setAssignments((prev) => prev.filter((x) => x.id !== a.id));
    if (selectedAssignmentId === a.id) {
      setSelectedAssignmentId(assignments.find((x) => x.id !== a.id)?.id || '');
    }
    showToast('Assignment deleted');
  };

  const activeAssignment =
    assignments.find((a) => a.id === selectedAssignmentId) || assignments[0] || null;
  const activeSubs = activeAssignment
    ? submissions.filter((s) => s.assignment_id === activeAssignment.id)
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">
              Assignments &amp; Grading Studio
            </h1>
            <p className="text-xs text-portal-muted">
              Upload assignments, inspect student submissions &amp; files, and publish grades
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Upload New Assignment
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
          Loading assignments &amp; submissions...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Assignments Selector */}
          <div className="lg:col-span-4 space-y-2.5 max-h-[75vh] overflow-y-auto pr-1">
            {assignments.map((a) => {
              const aSubs = submissions.filter((s) => s.assignment_id === a.id);
              const ungraded = aSubs.filter((s) => s.status !== 'Graded').length;
              const isSelected = activeAssignment?.id === a.id;

              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedAssignmentId(a.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-indigo-500 bg-portal-accentSoft ring-1 ring-indigo-500/40'
                      : 'border-portal-border bg-portal-card hover:bg-portal-cardHover'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-indigo-400">
                      {a.code_label} · {a.category}
                    </span>
                    <span className="text-portal-faint">{a.total_marks} marks</span>
                  </div>
                  <p className="mt-1 truncate text-sm font-bold text-portal-text">
                    {a.title}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="text-portal-muted">
                      {aSubs.length} submitted
                    </span>
                    {ungraded > 0 ? (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                        {ungraded} to grade
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold text-emerald-400">
                        Up to date
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Selected Assignment & Student Submissions Grading */}
          <div className="lg:col-span-8 space-y-5">
            {activeAssignment && (
              <>
                <div className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="rounded-md bg-portal-accentSoft px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-400">
                        {activeAssignment.category} · {activeAssignment.total_marks} Marks
                      </span>
                      <h2 className="mt-1.5 font-display text-xl font-bold text-portal-text">
                        {activeAssignment.title}
                      </h2>
                      <p className="text-xs text-portal-muted">
                        Due:{' '}
                        {new Date(activeAssignment.due_at).toLocaleString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true,
                        })}{' '}
                        · {activeAssignment.allow_late ? 'Open / Late Allowed' : 'Strict Deadline'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAssignment(activeAssignment)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-400 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                  <p className="whitespace-pre-line text-xs text-portal-muted line-clamp-3">
                    {activeAssignment.instructions}
                  </p>
                </div>

                <div className="space-y-3.5">
                  <h3 className="text-sm font-bold text-portal-text">
                    Received Submissions ({activeSubs.length})
                  </h3>

                  {activeSubs.length === 0 ? (
                    <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-xs text-portal-muted">
                      No students have submitted work for this assignment yet.
                    </div>
                  ) : (
                    activeSubs.map((sub) => {
                      const draft = gradeInputs[sub.id] || { marks: '', feedback: '' };
                      const isGraded =
                        sub.status === 'Graded' &&
                        sub.marks_obtained !== null &&
                        sub.marks_obtained !== undefined;

                      return (
                        <div
                          key={sub.id}
                          className="rounded-2xl border border-portal-border bg-portal-card p-5 shadow-portal space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-portal-text">
                                {sub.student?.full_name || 'Student'}{' '}
                                <span className="ml-1 font-mono text-xs text-indigo-400">
                                  #{sub.student?.student_id || '—'}
                                </span>
                              </p>
                              <p className="text-[11px] text-portal-faint">
                                Submitted{' '}
                                {new Date(sub.submitted_at).toLocaleString('en-GB', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  hour12: true,
                                })}
                              </p>
                            </div>

                            {isGraded ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400">
                                <CheckCircle2 className="h-3.5 w-3.5" /> Graded:{' '}
                                {sub.marks_obtained}/{activeAssignment.total_marks}
                              </span>
                            ) : (
                              <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-400">
                                Needs Grading
                              </span>
                            )}
                          </div>

                          {/* Submitted Links & Uploaded Files */}
                          <div className="flex flex-wrap gap-2.5 text-xs">
                            {sub.live_url && (
                              <a
                                href={sub.live_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-portal-border bg-portal-bg px-3 py-1.5 font-semibold text-indigo-400 hover:border-indigo-500/40"
                              >
                                <ExternalLink className="h-3.5 w-3.5" /> Live Deployment
                              </a>
                            )}
                            {sub.repo_url && (
                              <a
                                href={sub.repo_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-xl border border-portal-border bg-portal-bg px-3 py-1.5 font-semibold text-cyan-400 hover:border-cyan-500/40"
                              >
                                <ExternalLink className="h-3.5 w-3.5" /> GitHub Repo
                              </a>
                            )}
                            {sub.file_url && (
                              <a
                                href={sub.file_url}
                                target="_blank"
                                rel="noreferrer"
                                download={sub.file_name || true}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-semibold text-emerald-400"
                              >
                                <FileCheck className="h-3.5 w-3.5" />{' '}
                                {sub.file_name || 'Download Uploaded File'}
                              </a>
                            )}
                          </div>

                          {sub.notes && (
                            <p className="rounded-xl bg-portal-bg/60 p-3 text-xs text-portal-muted">
                              <strong className="text-portal-text">Student Note:</strong>{' '}
                              {sub.notes}
                            </p>
                          )}

                          {/* Inline Grading Controls */}
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 border-t border-portal-border pt-4 items-end">
                            <div className="sm:col-span-3">
                              <label className="mb-1 block text-[11px] font-semibold text-portal-muted">
                                Marks (out of {activeAssignment.total_marks})
                              </label>
                              <input
                                type="number"
                                step="0.5"
                                min={0}
                                max={activeAssignment.total_marks}
                                value={draft.marks}
                                onChange={(e) =>
                                  setGradeInputs((prev) => ({
                                    ...prev,
                                    [sub.id]: { ...draft, marks: e.target.value },
                                  }))
                                }
                                placeholder={`0–${activeAssignment.total_marks}`}
                                className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 font-mono text-xs font-bold text-portal-text"
                              />
                            </div>
                            <div className="sm:col-span-6">
                              <label className="mb-1 block text-[11px] font-semibold text-portal-muted">
                                Instructor Feedback
                              </label>
                              <input
                                type="text"
                                value={draft.feedback}
                                onChange={(e) =>
                                  setGradeInputs((prev) => ({
                                    ...prev,
                                    [sub.id]: { ...draft, feedback: e.target.value },
                                  }))
                                }
                                placeholder="Great component structure and clean responsive design..."
                                className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-xs text-portal-text"
                              />
                            </div>
                            <div className="sm:col-span-3">
                              <button
                                type="button"
                                disabled={draft.saving}
                                onClick={() => handleSaveGrade(sub, activeAssignment)}
                                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 py-2 text-xs font-bold text-white shadow-md hover:brightness-110 disabled:opacity-60"
                              >
                                <Award className="h-3.5 w-3.5" />
                                {draft.saving ? 'Saving...' : isGraded ? 'Update Grade' : 'Save Grade'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Upload New Assignment Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl border border-portal-border bg-portal-card p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-portal-text">
                Upload &amp; Publish New Assignment
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-lg p-1 text-portal-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">Batch</label>
                  <select
                    value={form.batch_id}
                    onChange={(e) => setForm({ ...form, batch_id: e.target.value })}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  >
                    {batches
                      .filter((b) => b.is_active)
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.batch_name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  >
                    <option value="ASSIGNMENT">ASSIGNMENT</option>
                    <option value="MID">MID</option>
                    <option value="FINAL">FINAL</option>
                    <option value="PROJECT">PROJECT</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Short Code (Chart)
                  </label>
                  <input
                    type="text"
                    value={form.code_label}
                    onChange={(e) => setForm({ ...form, code_label: e.target.value })}
                    placeholder="e.g. A11"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 font-mono text-portal-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Assignment Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Next.js App Router & API Routes Assignment"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-sm text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Total Marks *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.total_marks}
                    onChange={(e) =>
                      setForm({ ...form, total_marks: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 font-mono text-portal-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Submission Deadline *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={form.due_at}
                    onChange={(e) => setForm({ ...form, due_at: e.target.value })}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Starter Repo / Reference Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={form.reference_url}
                    onChange={(e) => setForm({ ...form, reference_url: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-portal-muted">
                  Detailed Instructions *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  placeholder="Step-by-step assignment instructions..."
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2 text-portal-text"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-portal-muted">
                  Submission Requirements
                </label>
                <textarea
                  rows={2}
                  value={form.submission_requirements}
                  onChange={(e) =>
                    setForm({ ...form, submission_requirements: e.target.value })
                  }
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2 text-portal-text"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-portal-borderStrong bg-portal-bg/60 px-4 py-3">
                <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-indigo-400">
                  <UploadCloud className="h-4 w-4" />
                  <span>
                    {uploadingResource
                      ? 'Uploading starter file...'
                      : form.attachment_name
                      ? `Attached: ${form.attachment_name}`
                      : 'Attach Starter ZIP / PDF Resource (Optional)'}
                  </span>
                  <input
                    type="file"
                    onChange={handleAttachmentUpload}
                    className="hidden"
                  />
                </label>

                <label className="flex items-center gap-2 text-portal-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.allow_late}
                    onChange={(e) => setForm({ ...form, allow_late: e.target.checked })}
                  />
                  Allow late file submissions
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-xl border border-portal-border px-4 py-2 font-semibold text-portal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || uploadingResource}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2 font-bold text-white hover:brightness-110"
                >
                  {creating ? 'Publishing...' : 'Publish Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
