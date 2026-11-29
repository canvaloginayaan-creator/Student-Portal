import React, { useEffect, useState } from 'react';
import { Megaphone, Send } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { createAnnouncement, fetchAllNotifications } from '../../lib/portalApi';
import type { PortalNotification } from '../../types/portal';

export function FacultyAnnouncementsPage() {
  const { batches, showToast } = usePortal();
  const [items, setItems] = useState<PortalNotification[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('Announcement');
  const [priority, setPriority] = useState('High priority');
  const [batchId, setBatchId] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchAllNotifications().then(setItems);
  }, []);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSending(true);
    try {
      const created = await createAnnouncement({
        batch_id: batchId || null,
        title: title.trim(),
        body: body.trim(),
        category,
        priority,
        external_url: externalUrl.trim() || undefined,
        external_label: externalUrl.trim()
          ? externalUrl.replace(/^https?:\/\//, '').slice(0, 38)
          : undefined,
      });
      setItems((prev) => [created, ...prev]);
      setTitle('');
      setBody('');
      setExternalUrl('');
      showToast('Announcement broadcasted to Student Portal Notifications!');
    } catch {
      showToast('Failed to send announcement', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
          <Megaphone className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">
            Broadcast Announcements
          </h1>
          <p className="text-xs text-portal-muted">
            Push instant notifications to all students or a specific batch
          </p>
        </div>
      </div>

      <form
        onSubmit={handleBroadcast}
        className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-portal space-y-4 text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block font-semibold text-portal-muted">Audience</label>
            <select
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2.5 text-portal-text"
            >
              <option value="">All Batches (Portal-wide)</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.batch_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-portal-muted">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2.5 text-portal-text"
            >
              <option value="Announcement">Announcement</option>
              <option value="Academic">Academic</option>
              <option value="Exam">Exam</option>
              <option value="Schedule">Schedule</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block font-semibold text-portal-muted">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-xl border border-portal-border bg-portal-bg px-3 py-2.5 text-portal-text"
            >
              <option value="High priority">High priority</option>
              <option value="Medium priority">Medium priority</option>
              <option value="Low priority">Low priority</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block font-semibold text-portal-muted">
            Headline *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. 📢 Final Project Demo Day Schedule Announced"
            className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-sm text-portal-text"
          />
        </div>

        <div>
          <label className="mb-1 block font-semibold text-portal-muted">
            Announcement Message *
          </label>
          <textarea
            rows={3}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write the full notification message students will read..."
            className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-sm text-portal-text"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            type="url"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            placeholder="Optional external link (https://...)"
            className="w-full sm:w-80 rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2 text-portal-text"
          />
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 font-bold text-white shadow-md hover:brightness-110"
          >
            <Send className="h-3.5 w-3.5" />
            {sending ? 'Broadcasting...' : 'Broadcast Notification'}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="text-sm font-bold text-portal-text">
          Recent Sent Notifications ({items.length})
        </h2>
        {items.map((n) => (
          <div
            key={n.id}
            className="rounded-2xl border border-portal-border bg-portal-card p-5 space-y-1.5"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-portal-text">{n.title}</span>
              <span className="text-[11px] text-portal-faint">
                {new Date(n.created_at).toLocaleDateString('en-GB')}
              </span>
            </div>
            <p className="text-xs text-portal-muted">{n.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
