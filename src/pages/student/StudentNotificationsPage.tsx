import React, { useEffect, useState } from 'react';
import { Bell, Megaphone, ExternalLink, CheckCheck } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  fetchNotificationsForStudent,
  markNotificationRead,
} from '../../lib/portalApi';
import type { PortalNotification } from '../../types/portal';

export function StudentNotificationsPage() {
  const { student, refreshUnreadCount } = usePortal();
  const [items, setItems] = useState<PortalNotification[]>([]);
  const [tab, setTab] = useState<'all' | 'unread'>('all');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student?.id) return;
    setLoading(true);
    fetchNotificationsForStudent(student.id, student.current_batch_id)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [student?.id, student?.current_batch_id]);

  const handleMarkRead = async (notifId: string) => {
    if (!student?.id) return;
    await markNotificationRead(notifId, student.id);
    setItems((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n))
    );
    refreshUnreadCount();
  };

  const handleMarkAllRead = async () => {
    if (!student?.id) return;
    for (const n of items.filter((i) => !i.is_read)) {
      await markNotificationRead(n.id, student.id);
    }
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    refreshUnreadCount();
  };

  const filtered = tab === 'unread' ? items.filter((i) => !i.is_read) : items;

  const formatRelTime = (iso: string) => {
    const diffDays = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
    if (diffDays <= 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return `${Math.floor(diffDays / 7)} weeks ago`;
  };

  return (
    <div className="space-y-6">
      {/* Header (matches Screenshot 11) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">
              Notifications
            </h1>
            <p className="text-xs text-portal-muted">
              {items.length} {items.length === 1 ? 'notification' : 'notifications'}
            </p>
          </div>
        </div>

        {items.some((i) => !i.is_read) && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-portal-border bg-portal-card px-3.5 py-2 text-xs font-semibold text-portal-muted hover:text-portal-text"
          >
            <CheckCheck className="h-3.5 w-3.5 text-indigo-400" /> Mark all as read
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('all')}
          className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
            tab === 'all'
              ? 'bg-portal-elevated text-indigo-500 dark:text-indigo-300 ring-1 ring-portal-accentBorder'
              : 'text-portal-muted hover:bg-portal-card'
          }`}
        >
          All
        </button>
        <button
          type="button"
          onClick={() => setTab('unread')}
          className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
            tab === 'unread'
              ? 'bg-portal-elevated text-indigo-500 dark:text-indigo-300 ring-1 ring-portal-accentBorder'
              : 'text-portal-muted hover:bg-portal-card'
          }`}
        >
          Unread ({items.filter((i) => !i.is_read).length})
        </button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
          Loading notifications...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-12 text-center text-xs text-portal-muted">
          You&apos;re all caught up! No unread notifications.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((n) => {
            const isLong = n.body.length > 165;
            const isExp = Boolean(expanded[n.id]);

            return (
              <div
                key={n.id}
                onClick={() => !n.is_read && handleMarkRead(n.id)}
                className={`rounded-2xl border border-portal-border ${
                  !n.is_read ? 'border-l-4 border-l-amber-400' : ''
                } bg-portal-card p-5 sm:p-6 shadow-portal space-y-3 transition hover:border-portal-borderStrong`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                      <Megaphone className="h-4 w-4" />
                    </div>
                    <div className="space-y-1.5">
                      <h2 className="text-sm font-bold text-portal-text">{n.title}</h2>
                      <p className="whitespace-pre-line text-xs leading-relaxed text-portal-muted">
                        {isLong && !isExp ? `${n.body.slice(0, 165)}...` : n.body}
                      </p>
                      {isLong && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpanded((prev) => ({ ...prev, [n.id]: !prev[n.id] }));
                          }}
                          className="text-xs font-semibold text-indigo-400 hover:underline"
                        >
                          {isExp ? 'Show less' : 'Show more'}
                        </button>
                      )}

                      {n.external_url && (
                        <div className="pt-1.5">
                          <a
                            href={n.external_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-portal-accentSoft px-3 py-1 text-[11px] font-semibold text-indigo-400 hover:underline"
                          >
                            <ExternalLink className="h-3 w-3" />
                            {n.external_label || n.external_url}
                          </a>
                        </div>
                      )}

                      <div className="flex items-center gap-2.5 pt-2 text-[11px]">
                        <span className="rounded-md bg-portal-bg px-2.5 py-0.5 font-semibold text-portal-muted border border-portal-border">
                          {n.category}
                        </span>
                        <span className="text-portal-faint">{n.priority}</span>
                      </div>
                    </div>
                  </div>

                  <span className="shrink-0 text-[11px] text-portal-faint">
                    {formatRelTime(n.created_at)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
