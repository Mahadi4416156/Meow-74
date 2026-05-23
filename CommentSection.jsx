'use client';

import { useState, useEffect } from 'react';
import { commentsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import Avatar from '@/components/ui/Avatar';
import { FiHeart, FiSend, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

function CommentItem({ comment, currentUser, onDelete }) {
  const [liked,      setLiked]      = useState(comment.isLiked || false);
  const [likeCount,  setLikeCount]  = useState(comment.likeCount || 0);

  const handleLike = async () => {
    if (!currentUser) { toast.error('Sign in to like'); return; }
    try {
      const res = await commentsAPI.likeComment(comment._id);
      setLiked(res.data.isLiked);
      setLikeCount(res.data.likeCount);
    } catch {}
  };

  const handleDelete = async () => {
    try {
      await commentsAPI.deleteComment(comment._id);
      onDelete(comment._id);
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  return (
    <div className="flex gap-2.5 group animate-fade-in">
      <Avatar src={comment.author.avatar} name={comment.author.displayName} size={30} />
      <div className="flex-1 min-w-0">
        <div className="bg-[var(--bg-hover)] rounded-2xl rounded-tl-sm px-3.5 py-2.5">
          <p className="text-xs font-semibold text-[var(--text-primary)]">{comment.author.displayName}</p>
          <p className="text-sm text-[var(--text-primary)] mt-0.5 leading-snug">{comment.content}</p>
        </div>
        <div className="flex items-center gap-3 mt-1 ml-1">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1 text-xs transition-all ${liked ? 'text-red-400' : 'text-[var(--text-muted)] hover:text-red-400'}`}
          >
            <FiHeart size={12} className={liked ? 'fill-current' : ''} />
            {likeCount > 0 && <span>{likeCount}</span>}
          </button>
          <span className="text-xs text-[var(--text-muted)]">
            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
          </span>
          {currentUser?._id === comment.author._id && (
            <button
              onClick={handleDelete}
              className="text-xs text-[var(--text-muted)] hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
            >
              <FiTrash2 size={11} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CommentSection({ postId, visible }) {
  const { user } = useAuth();
  const [comments, setComments]  = useState([]);
  const [text,     setText]      = useState('');
  const [loading,  setLoading]   = useState(false);
  const [posting,  setPosting]   = useState(false);
  const [page,     setPage]      = useState(1);
  const [hasMore,  setHasMore]   = useState(false);

  useEffect(() => {
    if (!visible) return;
    setLoading(true);
    commentsAPI.getComments(postId, 1)
      .then((res) => {
        setComments(res.data.comments);
        setHasMore(res.data.pagination.pages > 1);
        setPage(1);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [postId, visible]);

  const loadMore = async () => {
    try {
      const res = await commentsAPI.getComments(postId, page + 1);
      setComments((prev) => [...prev, ...res.data.comments]);
      setHasMore(page + 1 < res.data.pagination.pages);
      setPage((p) => p + 1);
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || !user) return;
    setPosting(true);
    try {
      const res = await commentsAPI.createComment(postId, { content: text.trim() });
      setComments((prev) => [res.data.comment, ...prev]);
      setText('');
    } catch {
      toast.error('Failed to post comment');
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = (id) => setComments((prev) => prev.filter((c) => c._id !== id));

  if (!visible) return null;

  return (
    <div className="border-t border-[var(--border)] pt-4 space-y-3 animate-slide-up">
      {/* Comment Input */}
      {user && (
        <form onSubmit={handleSubmit} className="flex gap-2.5 items-center">
          <Avatar src={user.avatar} name={user.displayName} size={30} />
          <div className="flex-1 relative">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              placeholder="Write a comment…"
              className="input-base py-2 pr-10 text-sm rounded-2xl"
            />
            <button
              type="submit"
              disabled={!text.trim() || posting}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400 hover:text-brand-300 disabled:opacity-30 transition-colors"
            >
              {posting
                ? <span className="w-3.5 h-3.5 border-2 border-brand-400/30 border-t-brand-400 rounded-full animate-spin inline-block" />
                : <FiSend size={14} />
              }
            </button>
          </div>
        </form>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="flex gap-2.5">
              <div className="w-8 h-8 rounded-full skeleton shrink-0" />
              <div className="flex-1 h-12 rounded-2xl skeleton" />
            </div>
          ))}
        </div>
      ) : comments.length > 0 ? (
        <div className="space-y-3">
          {comments.map((c) => (
            <CommentItem key={c._id} comment={c} currentUser={user} onDelete={handleDelete} />
          ))}
          {hasMore && (
            <button onClick={loadMore} className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
              Load more comments…
            </button>
          )}
        </div>
      ) : (
        <p className="text-xs text-[var(--text-muted)] text-center py-2">
          No comments yet. Be the first!
        </p>
      )}
    </div>
  );
}
