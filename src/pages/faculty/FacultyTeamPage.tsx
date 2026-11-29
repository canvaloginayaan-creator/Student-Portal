import React, { useEffect, useState } from 'react';
import { UserCog, Plus, X, Mail, ShieldCheck, Copy, Check } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { createFacultyAccount, fetchFacultyList } from '../../lib/portalApi';
import type { FacultyProfile } from '../../types/portal';

export function FacultyTeamPage() {
  const { showToast } = usePortal();
  const [members, setMembers] = useState<FacultyProfile[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [issuedFaculty, setIssuedFaculty] = useState<{
    email: string;
    password: string;
    name: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'Instructor',
    department: 'Frontend Web Development',
    campus: 'Anjuman Complex Campus (Sakhi Hasan)',
    phone: '',
  });

  useEffect(() => {
    fetchFacultyList().then(setMembers);
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createFacultyAccount(form);
    if (!res.success || !res.faculty) {
      showToast(res.error || 'Could not create faculty account', 'error');
      return;
    }
    setMembers((prev) => [...prev, res.faculty!]);
    setIssuedFaculty({
      email: form.email,
      password: form.password,
      name: form.full_name,
    });
    setShowAdd(false);
    setForm({
      full_name: '',
      email: '',
      password: '',
      role: 'Instructor',
      department: 'Frontend Web Development',
      campus: 'Anjuman Complex Campus (Sakhi Hasan)',
      phone: '',
    });
    showToast(`Faculty credentials created for ${res.faculty.full_name}!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-md">
            <UserCog className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">
              Faculty Team &amp; Credentials
            </h1>
            <p className="text-xs text-portal-muted">
              Issue official instructor Email &amp; Password accounts for the Faculty Portal
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Issue New Faculty Login
        </button>
      </div>

      {issuedFaculty && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-500/35 bg-cyan-500/10 p-4 text-xs">
          <div>
            <span className="font-bold text-cyan-400">
              ✓ Instructor Account Created ({issuedFaculty.name}):
            </span>{' '}
            <span className="ml-2 font-mono font-bold text-portal-text">
              Email: {issuedFaculty.email} · Password: {issuedFaculty.password}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(
                `Email: ${issuedFaculty.email} | Password: ${issuedFaculty.password}`
              );
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/20 px-3 py-1.5 font-bold text-cyan-300"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Login'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {members.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-sm font-bold text-white">
                  {m.full_name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-portal-text">{m.full_name}</h3>
                  <p className="text-xs text-cyan-400 font-semibold">{m.role}</p>
                </div>
              </div>
              <ShieldCheck className="h-5 w-5 text-indigo-400" />
            </div>

            <div className="space-y-1 text-xs text-portal-muted border-t border-portal-border pt-3">
              <p className="flex items-center gap-2 font-mono text-portal-text">
                <Mail className="h-3.5 w-3.5 text-indigo-400" /> {m.email}
              </p>
              <p>{m.department} · {m.campus}</p>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-portal-border bg-portal-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-portal-text">
                Issue New Faculty Account
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-lg p-1 text-portal-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-portal-muted">
                  Instructor Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="e.g. Sir Usama Rehman"
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Assigned Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="usama@banoqabil.pk"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 font-mono text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Assigned Password *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="e.g. Teach@2026"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 font-mono text-portal-text"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  >
                    <option value="Instructor">Instructor</option>
                    <option value="Senior Instructor">Senior Instructor</option>
                    <option value="Academic Coordinator">Academic Coordinator</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Department / Track
                  </label>
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-portal-muted">Campus</label>
                <input
                  type="text"
                  value={form.campus}
                  onChange={(e) => setForm({ ...form, campus: e.target.value })}
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="rounded-xl border border-portal-border px-4 py-2 font-semibold text-portal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white"
                >
                  Create Faculty Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
