'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { postsAPI } from '@/lib/api';
import { formatDistanceToNow } from 'date-fns';
import { FiHeart, FiMessageCircle, FiShare2, FiMoreHorizontal, FiTrash2, FiEdit2 } from 'react-icons/fi';
import Avatar from '@/components/ui/Avatar';
import CommentSection from './CommentSection';
import toast from 'react-hot-toast';

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth();

  const [liked,         setLiked]         = useState(post.isLiked || false);
  const [likeCount,     setLikeCount]     = useState(post.likeCount || post.likes?.length || 0);
  const [showComments,  setShowComments]  = useState(false);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0);
  const [menuOpen,      setMenuOpen]      = useState(false);
  const [likeAnim,      setLikeAnim]      = useState(false);

  const isOwner = user?._id === post.author?._id;

  const handleLike = async () => {
    if (!user) { toast.error('Sign in to like posts'); return; }
    const prevLiked = liked;
    const prevCount = likeCount;
    // Optimistic update
    setLiked(!liked);
    setLikeCount((p) => p + (liked ? -1 : 1));
    if (!liked) { setLikeAnim(true); setTimeout(() => setLikeAnim(false), 400); }
    try {
      const res = await postsAPI.likePost(post._id);
      setLiked(res.data.isLiked);
      setLikeCount(res.data.likeCount);
    } catch {
      setLiked(prevLiked);
      setLikeCount(prevCount);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return;
    try {
      await postsAPI.deletePost(post._id);
      onDelete?.(post._id);
      toast.success('Post deleted');
    } catch {
      toast.error('Failed to delete post');
    }
    setMenuOpen(false);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/post/${post._id}`);
    toast.success('Link copied!');
  };

  return (
    <article className="card post-card p-5 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <Link href={`/profile/${post.author?.username}`} className="flex items-center gap-3 group">
          <Avatar src={post.author?.avatar} name={post.author?.displayName} size={42} />
          <div>
            <p className="font-semibold text-sm text-[var(--text-primary)] group-hover:text-brand-400 transition-colors">
              {post.author?.displayName}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              @{post.author?.username} · {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </p>
          </div>
        </Link>

        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen((p) => !p)}
              className="btn-ghost p-1.5 rounded-lg"
            >
              <FiMoreHorizontal size={18} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full mt-1 w-44 card shadow-xl overflow-hidden animate-scale-in z-10">
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <FiTrash2 size={14} /> Delete post
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      {post.content && (
        <p className="text-sm leading-relaxed text-[var(--text-primary)] mb-3 whitespace-pre-wrap">
          {post.content}
        </p>
      )}

      {/* Images */}
      {post.images?.length > 0 && (
        <div className={`grid gap-2 mb-3 rounded-xl overflow-hidden ${post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {post.images.map((img, idx) => (
            <img
              key={idx}
              src={img.url}
              alt=""
              className={`w-full object-cover ${post.images.length === 1 ? 'max-h-96 rounded-xl' : 'aspect-square'}`}
            />
          ))}
        </div>
      )}

      {/* Stats row */}
      {(likeCount > 0 || commentsCount > 0) && (
        <div className="flex items-center gap-4 pb-2 mb-2 border-b border-[var(--border)] text-xs text-[var(--text-muted)]">
          {likeCount > 0 && (
            <span>{likeCount} {likeCount === 1 ? 'like' : 'likes'}</span>
          )}
          {commentsCount > 0 && (
            <button onClick={() => setShowComments((p) => !p)} className="hover:text-[var(--text-primary)] transition-colors">
              {commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}
            </button>
          )}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex items-center gap-1 -mx-1">
        <button
          onClick={handleLike}
          className={`flex items-center gap-2 flex-1 justify-center py-2 rounded-xl text-sm font-medium transition-all ${
            liked
              ? 'text-red-400 bg-red-500/10'
              : 'text-[var(--text-muted)] hover:text-red-400 hover:bg-red-500/10'
          }`}
        >
          <FiHeart
            size={17}
            className={`${liked ? 'fill-current' : ''} ${likeAnim ? 'animate-heart-pop' : ''}`}
          />
          Like
        </button>

        <button
          onClick={() => setShowComments((p) => !p)}
          className={`flex items-center gap-2 flex-1 justify-center py-2 rounded-xl text-sm font-medium transition-all ${
            showComments
              ? 'text-brand-400 bg-brand-500/10'
              : 'text-[var(--text-muted)] hover:text-brand-400 hover:bg-brand-500/10'
          }`}
        >
          <FiMessageCircle size={17} />
          Comment
        </button>

        <button
          onClick={handleShare}
          className="flex items-center gap-2 flex-1 justify-center py-2 rounded-xl text-sm font-medium text-[var(--text-muted)] hover:text-brand-400 hover:bg-brand-500/10 transition-all"
        >
          <FiShare2 size={17} />
          Share
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="mt-3">
          <CommentSection postId={post._id} visible={showComments} />
        </div>
      )}
    </article>
  );
}
