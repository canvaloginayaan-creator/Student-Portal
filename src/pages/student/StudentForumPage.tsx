import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  MessageSquare,
  Pin,
  Send,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  createForumPost,
  createForumReply,
  fetchForumPosts,
} from '../../lib/portalApi';
import type { ForumPost } from '../../types/portal';

export function StudentForumPage() {
  const navigate = useNavigate();
  const { student, currentBatch, showToast } = usePortal();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTag, setNewTag] = useState('Question');
  const [newContent, setNewContent] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const loadPosts = () => {
    setLoading(true);
    fetchForumPosts(currentBatch?.id)
      .then(setPosts)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPosts();
  }, [currentBatch?.id]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student || !currentBatch) return;
    if (!newTitle.trim() || !newContent.trim()) return;
    try {
      const created = await createForumPost({
        batch_id: currentBatch.id,
        author_type: 'student',
        author_id: student.id,
        author_name: student.full_name,
        author_badge: student.student_id,
        title: newTitle.trim(),
        content: newContent.trim(),
        tag: newTag,
        is_pinned: false,
      });
      setPosts((prev) => [created, ...prev]);
      setNewTitle('');
      setNewContent('');
      setShowNewModal(false);
      showToast('Discussion posted to Class Forum!');
    } catch {
      showToast('Failed to create post', 'error');
    }
  };

  const handleReply = async (postId: string) => {
    const text = (replyDrafts[postId] || '').trim();
    if (!text || !student) return;
    try {
      const reply = await createForumReply({
        post_id: postId,
        author_type: 'student',
        author_id: student.id,
        author_name: student.full_name,
        author_badge: student.student_id,
        content: text,
      });
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, replies: [...(p.replies || []), reply] } : p
        )
      );
      setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
      showToast('Reply added!');
    } catch {
      showToast('Could not post reply', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/classroom')}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-portal-border bg-portal-card text-portal-muted hover:text-portal-text"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-portal-text">Class Forum</h1>
            <p className="text-xs text-portal-muted">
              Ask questions, share code tips, and discuss with classmates &amp; instructors
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/20 hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> New Discussion
        </button>
      </div>

      {showNewModal && (
        <form
          onSubmit={handleCreatePost}
          className="rounded-2xl border border-portal-accentBorder bg-portal-card p-6 space-y-4 shadow-portal"
        >
          <h2 className="text-sm font-bold text-portal-text">Start a Class Discussion</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Discussion title or question..."
                className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-sm text-portal-text"
              />
            </div>
            <select
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              className="rounded-xl border border-portal-border bg-portal-bg px-3 py-2.5 text-xs text-portal-text"
            >
              <option value="Question">Question</option>
              <option value="Tips & Tricks">Tips &amp; Tricks</option>
              <option value="Project Showcase">Project Showcase</option>
              <option value="Discussion">Discussion</option>
            </select>
          </div>
          <textarea
            rows={3}
            required
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Describe your question, share a snippet, or start a conversation..."
            className="w-full rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2.5 text-sm text-portal-text"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="rounded-xl border border-portal-border px-4 py-2 text-xs font-semibold text-portal-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-500"
            >
              Publish Thread
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-2xl border border-portal-border bg-portal-card p-10 text-center text-sm text-portal-muted">
          Loading class discussions...
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div
              key={post.id}
              className={`rounded-2xl border ${
                post.is_pinned ? 'border-indigo-500/35' : 'border-portal-border'
              } bg-portal-card p-6 space-y-4 shadow-portal`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white ${
                      post.author_type === 'faculty'
                        ? 'bg-gradient-to-br from-cyan-500 to-indigo-600'
                        : 'bg-gradient-to-br from-indigo-500 to-violet-600'
                    }`}
                  >
                    {post.author_name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-portal-text">
                        {post.author_name}
                      </span>
                      {post.author_type === 'faculty' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-400">
                          <ShieldCheck className="h-3 w-3" /> Instructor
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] text-portal-faint">
                          #{post.author_badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-portal-faint">
                      {new Date(post.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {post.is_pinned && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-400">
                      <Pin className="h-3 w-3" /> Pinned
                    </span>
                  )}
                  <span className="rounded-full bg-portal-accentSoft px-2.5 py-0.5 text-[10px] font-semibold text-indigo-400">
                    {post.tag}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-portal-text">{post.title}</h3>
                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-portal-muted">
                  {post.content}
                </p>
              </div>

              {/* Replies */}
              {post.replies && post.replies.length > 0 && (
                <div className="space-y-2.5 border-t border-portal-border pt-4">
                  {post.replies.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-xl border border-portal-border bg-portal-bg/60 px-4 py-3 text-xs"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-portal-text">{r.author_name}</span>
                        {r.author_type === 'faculty' && (
                          <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-400">
                            Instructor
                          </span>
                        )}
                      </div>
                      <p className="text-portal-muted">{r.content}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick Reply Input */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={replyDrafts[post.id] || ''}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                  }
                  onKeyDown={(e) => e.key === 'Enter' && handleReply(post.id)}
                  placeholder="Write a reply..."
                  className="flex-1 rounded-xl border border-portal-border bg-portal-bg px-3.5 py-2 text-xs text-portal-text focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleReply(post.id)}
                  className="inline-flex items-center gap-1 rounded-xl bg-portal-accentSoft px-3.5 py-2 text-xs font-bold text-indigo-400 hover:bg-indigo-500 hover:text-white transition"
                >
                  <Send className="h-3.5 w-3.5" /> Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
