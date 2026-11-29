import React, { useState } from 'react';
import {
  Camera,
  Pencil,
  Mail,
  Phone,
  User,
  CreditCard,
  MapPin,
  Map,
  GraduationCap,
  X,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { resetStudentPin, updateStudentProfile } from '../../lib/portalApi';
import { uploadPortalFile } from '../../lib/supabase';

export function StudentProfilePage() {
  const { student, setStudent, showToast } = usePortal();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [form, setForm] = useState({
    full_name: student?.full_name || '',
    email: student?.email || '',
    phone: student?.phone || '',
    gender: student?.gender || 'Male',
    cnic: student?.cnic || '',
    address: student?.address || '',
    area: student?.area || '',
    education: student?.education || '',
    new_pin: '',
  });

  if (!student) return null;

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const uploaded = await uploadPortalFile(file, 'avatars');
      const updated = await updateStudentProfile(student.id, {
        avatar_url: uploaded.url,
      });
      setStudent(updated);
      showToast('Profile photo updated!');
    } catch {
      showToast('Could not upload photo', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateStudentProfile(student.id, {
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        gender: form.gender,
        cnic: form.cnic,
        address: form.address,
        area: form.area,
        education: form.education,
      });
      if (form.new_pin && /^\d{4}$/.test(form.new_pin)) {
        await resetStudentPin(student.student_id, 'FACULTY_OVERRIDE', form.new_pin);
      }
      setStudent(updated);
      setEditing(false);
      showToast('Profile saved to Supabase!');
    } catch {
      showToast('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Profile Hero Card (matches Screenshot 10) */}
      <div className="rounded-2xl border border-portal-border bg-portal-card p-8 text-center shadow-portal">
        <div className="relative mx-auto h-24 w-24">
          <div className="h-24 w-24 overflow-hidden rounded-full bg-gradient-to-tr from-indigo-500 via-violet-500 to-cyan-400 p-[3px]">
            {student.avatar_url ? (
              <img
                src={student.avatar_url}
                alt={student.full_name}
                className="h-full w-full rounded-full object-cover bg-portal-card"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-portal-card text-2xl font-extrabold text-indigo-400">
                {student.full_name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)}
              </div>
            )}
          </div>
          <label
            title="Upload profile photo"
            className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-indigo-600 text-white shadow-md ring-2 ring-portal-card hover:bg-indigo-500"
          >
            <Camera className="h-4 w-4" />
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
              disabled={uploadingAvatar}
            />
          </label>
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold text-portal-text">
          {student.full_name}
        </h1>
        <p className="mt-1 font-mono text-xs text-portal-muted">{student.student_id}</p>

        <button
          type="button"
          onClick={() => {
            setForm({
              full_name: student.full_name,
              email: student.email,
              phone: student.phone || '',
              gender: student.gender || 'Male',
              cnic: student.cnic || '',
              address: student.address || '',
              area: student.area || '',
              education: student.education || '',
              new_pin: '',
            });
            setEditing(true);
          }}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-portal-border bg-portal-bg/80 px-4 py-1.5 text-xs font-semibold text-portal-text hover:border-portal-borderStrong"
        >
          <Pencil className="h-3.5 w-3.5 text-indigo-400" />
          Complete / Edit Profile
        </button>
      </div>

      {/* Primary Contact Card */}
      <div className="divide-y divide-portal-border rounded-2xl border border-portal-border bg-portal-card shadow-portal">
        <div className="flex items-center justify-between gap-4 px-6 py-4 text-xs">
          <span className="inline-flex items-center gap-3 text-portal-muted">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-portal-accentSoft text-indigo-400">
              <Mail className="h-4 w-4" />
            </span>
            Email
          </span>
          <span className="font-semibold text-portal-text">{student.email}</span>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4 text-xs">
          <span className="inline-flex items-center gap-3 text-portal-muted">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-portal-accentSoft text-indigo-400">
              <Phone className="h-4 w-4" />
            </span>
            Phone
          </span>
          <span className="font-mono font-semibold text-portal-text">
            {student.phone || '—'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4 text-xs">
          <span className="inline-flex items-center gap-3 text-portal-muted">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-portal-accentSoft text-indigo-400">
              <User className="h-4 w-4" />
            </span>
            Gender
          </span>
          <span className="font-semibold text-portal-text">{student.gender || 'Male'}</span>
        </div>
      </div>

      {/* Additional Details Card */}
      <div className="divide-y divide-portal-border rounded-2xl border border-portal-border bg-portal-card shadow-portal">
        <div className="px-6 py-3.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-portal-faint">
            Additional Details
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4 text-xs">
          <span className="inline-flex items-center gap-3 text-portal-muted">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-portal-accentSoft text-indigo-400">
              <CreditCard className="h-4 w-4" />
            </span>
            CNIC
          </span>
          <span className="font-mono font-semibold text-portal-text">
            {student.cnic || '—'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4 text-xs">
          <span className="inline-flex items-center gap-3 text-portal-muted">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-portal-accentSoft text-indigo-400">
              <MapPin className="h-4 w-4" />
            </span>
            Address
          </span>
          <span className="font-semibold text-portal-text text-right">
            {student.address || '—'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4 text-xs">
          <span className="inline-flex items-center gap-3 text-portal-muted">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-portal-accentSoft text-indigo-400">
              <Map className="h-4 w-4" />
            </span>
            Area
          </span>
          <span className="font-semibold text-portal-text">{student.area || '—'}</span>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4 text-xs">
          <span className="inline-flex items-center gap-3 text-portal-muted">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-portal-accentSoft text-indigo-400">
              <GraduationCap className="h-4 w-4" />
            </span>
            Education
          </span>
          <span className="font-semibold text-portal-text text-right">
            {student.education || '—'}
          </span>
        </div>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-portal-border bg-portal-card p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-portal-text">
                Edit Student Profile
              </h2>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg p-1 text-portal-muted hover:bg-portal-bg"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">CNIC</label>
                  <input
                    type="text"
                    value={form.cnic}
                    onChange={(e) => setForm({ ...form, cnic: e.target.value })}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 font-mono text-portal-text"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">Area</label>
                  <input
                    type="text"
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-portal-muted">
                    Change 4-Digit PIN (Optional)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={form.new_pin}
                    onChange={(e) =>
                      setForm({ ...form, new_pin: e.target.value.replace(/\D/g, '') })
                    }
                    placeholder="Leave blank to keep current"
                    className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 font-mono text-portal-text"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-portal-muted">Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-portal-muted">Education</label>
                <input
                  type="text"
                  value={form.education}
                  onChange={(e) => setForm({ ...form, education: e.target.value })}
                  className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2 text-portal-text"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-xl border border-portal-border px-4 py-2 font-semibold text-portal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white hover:bg-indigo-500"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
