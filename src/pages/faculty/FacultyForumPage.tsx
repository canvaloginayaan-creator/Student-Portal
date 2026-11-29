import React, { useEffect, useState } from 'react';
import { MessageSquare, Pin, Plus, Send, ShieldCheck } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  createForumPost,
  createForumReply,
  fetchForumPosts,
} from '../../lib/portalApi';
import type { ForumPost } from '../../types/portal';

export function FacultyForumPage() {
  const { faculty, batches, showToast } = usePortal();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isPinned, setIsPinned] = useState(true);
  const [replies, setReplies] = useState<Record<string, string>>({});

  const defaultBatchId =
    batches.find((b) => b.is_active)?.id || batches[0]?.id || '';

  useEffect(() => {
    fetchForumPosts().then(setPosts);
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faculty || !defaultBatchId || !title.trim() || !content.trim()) return;
    const created = await createForumPost({
      batch_id: defaultBatchId,
      author_type: 'faculty',
      author_id: faculty.id,
      author_name: faculty.full_name,
      author_badge: 'Instructor',
      title: title.trim(),
      content: content.trim(),
      tag: isPinned ? 'Announcement' : 'Instructor Note',
      is_pinned: isPinned,
    });
    setPosts((prev) => [created, ...prev]);
    setTitle('');
    setContent('');
    setShowNew(false);
    showToast('Posted instructor note to Class Forum!');
  };

  const handleReply = async (postId: string) => {
    const text = (replies[postId] || '').trim();
    if (!text || !faculty) return;
    const reply = await createForumReply({
      post_id: postId,
      author_type: 'faculty',
      author_id: faculty.id,
      author_name: faculty.full_name,
      author_badge: 'Instructor',
      content: text,
    });
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, replies: [...(p.replies || []), reply] } : p
      )
    );
    setReplies((prev) => ({ ...prev, [postId]: '' }));
    showToast('Instructor reply posted!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-md">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">
              Class Forum Moderation
            </h1>
            <p className="text-xs text-portal-muted">
              Answer student questions and pin class-wide forum threads
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Post Instructor Thread
        </button>
      </div>

      {showNew && (
        <form
          onSubmit={handlePublish}
          className="rounded-2xl border border-portal-accentBorder bg-portal-card p-6 space-y-3.5 text-xs shadow-portal"
        >
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Thread title..."
            className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-sm text-portal-text"
          />
          <textarea
            rows={3}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write guidance, resources, or code review notes..."
            className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-sm text-portal-text"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-portal-muted cursor-pointer">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
              />
              Pin thread to top of Student Forum
            </label>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 font-bold text-white"
            >
              Publish
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {posts.map((post) => (
          <div
            key={post.id}
            className="rounded-2xl border border-portal-border bg-portal-card p-6 space-y-4 shadow-portal"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-portal-text">{post.author_name}</span>
                {post.author_type === 'faculty' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-400">
                    <ShieldCheck className="h-3 w-3" /> Instructor
                  </span>
                ) : (
                  <span className="font-mono text-[11px] text-indigo-400">
                    #{post.author_badge}
                  </span>
                )}
              </div>
              {post.is_pinned && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-400">
                  <Pin className="h-3 w-3" /> Pinned
                </span>
              )}
            </div>

            <div>
              <h3 className="text-base font-bold text-portal-text">{post.title}</h3>
              <p className="mt-1 text-xs text-portal-muted whitespace-pre-line">
                {post.content}
              </p>
            </div>

            {post.replies && post.replies.length > 0 && (
              <div className="space-y-2 border-t border-portal-border pt-3">
                {post.replies.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-portal-border bg-portal-bg/60 px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-bold text-portal-text">{r.author_name}: </span>
                    <span className="text-portal-muted">{r.content}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={replies[post.id] || ''}
                onChange={(e) =>
                  setReplies((prev) => ({ ...prev, [post.id]: e.target.value }))
                }
                onKeyDown={(e) => e.key === 'Enter' && handleReply(post.id)}
                placeholder="Write official instructor reply..."
                className="flex-1 rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2 text-xs text-portal-text"
              />
              <button
                type="button"
                onClick={() => handleReply(post.id)}
                className="inline-flex items-center gap-1 rounded-xl bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-400 hover:bg-cyan-500/25"
              >
                <Send className="h-3.5 w-3.5" /> Reply
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
