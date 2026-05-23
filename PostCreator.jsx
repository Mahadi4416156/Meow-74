'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { postsAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { FiImage, FiX, FiSend } from 'react-icons/fi';
import Avatar from '@/components/ui/Avatar';

const MAX_CHARS = 2000;

export default function PostCreator({ onPostCreated }) {
  const { user } = useAuth();

  const [content,  setContent]  = useState('');
  const [images,   setImages]   = useState([]);   // { file, preview }
  const [loading,  setLoading]  = useState(false);
  const [focused,  setFocused]  = useState(false);

  const fileInputRef = useRef(null);
  const chars = content.length;
  const remaining = MAX_CHARS - chars;

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 4) {
      toast.error('Max 4 images per post');
      return;
    }
    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...newImages]);
    e.target.value = '';
  };

  const removeImage = (idx) => {
    setImages((prev) => {
      URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmit = async () => {
    if (!content.trim() && images.length === 0) {
      toast.error('Write something or add an image');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('content', content.trim());
      images.forEach((img) => formData.append('images', img.file));

      const res = await postsAPI.createPost(formData);
      onPostCreated?.(res.data.post);

      setContent('');
      setImages([]);
      setFocused(false);
      toast.success('Post shared!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className={`card p-4 transition-all duration-200 ${focused ? 'glow-accent border-brand-500/40' : ''}`}>
      <div className="flex gap-3">
        <Avatar src={user.avatar} name={user.displayName} size={42} />

        <div className="flex-1 min-w-0">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setFocused(true)}
            placeholder={`What's on your mind, ${user.displayName?.split(' ')[0]}?`}
            rows={focused ? 4 : 2}
            maxLength={MAX_CHARS}
            className="w-full bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm resize-none outline-none leading-relaxed transition-all"
          />

          {/* Image Previews */}
          {images.length > 0 && (
            <div className={`grid gap-2 mb-3 ${images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {images.map((img, idx) => (
                <div key={idx} className="relative rounded-xl overflow-hidden aspect-video bg-[var(--bg-hover)]">
                  <img src={img.preview} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeImage(idx)}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 hover:bg-black flex items-center justify-center text-white transition-colors"
                  >
                    <FiX size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          {(focused || content || images.length > 0) && (
            <div className="flex items-center justify-between pt-3 border-t border-[var(--border)] mt-2 animate-fade-in">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={images.length >= 4}
                  className="flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-brand-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed px-2 py-1 rounded-lg hover:bg-brand-500/10"
                >
                  <FiImage size={16} />
                  <span className="hidden sm:inline">Photo</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageSelect}
                  className="hidden"
                />

                {/* Character counter */}
                {chars > 1800 && (
                  <span className={`text-xs ${remaining < 100 ? 'text-red-400' : 'text-[var(--text-muted)]'}`}>
                    {remaining}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setFocused(false); setContent(''); setImages([]); }}
                  className="btn-ghost text-sm py-1.5 px-3"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading || (!content.trim() && images.length === 0)}
                  className="btn-primary flex items-center gap-2 text-sm py-2 px-4"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <FiSend size={14} />
                      Post
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
