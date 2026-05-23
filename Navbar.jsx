'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { usersAPI } from '@/lib/api';
import { FiZap, FiSearch, FiHome, FiBell, FiUser, FiLogOut, FiSettings, FiX } from 'react-icons/fi';
import Avatar from '@/components/ui/Avatar';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [searchQ,       setSearchQ]       = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching,     setSearching]     = useState(false);
  const [showDropdown,  setShowDropdown]  = useState(false);
  const [showSearch,    setShowSearch]    = useState(false);

  const searchRef  = useRef(null);
  const dropRef    = useRef(null);
  const searchTimer = useRef(null);

  // ─── Click outside to close ──────────────────────────────────────────────────
  useEffect(() => {
    const handleClick = (e) => {
      if (dropRef.current   && !dropRef.current.contains(e.target))   setShowDropdown(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearch(false);
        setSearchResults([]);
        setSearchQ('');
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // ─── Debounced search ────────────────────────────────────────────────────────
  const handleSearchInput = (e) => {
    const q = e.target.value;
    setSearchQ(q);
    clearTimeout(searchTimer.current);
    if (!q.trim()) { setSearchResults([]); return; }
    searchTimer.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await usersAPI.searchUsers(q);
        setSearchResults(res.data.users);
      } catch {}
      finally { setSearching(false); }
    }, 350);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-[var(--border)]">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/feed" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <FiZap className="text-white" size={16} />
          </div>
          <span className="font-bold text-lg font-[Syne] text-gradient hidden sm:block">Nexus</span>
        </Link>

        {/* Search */}
        <div className="flex-1 max-w-sm relative" ref={searchRef}>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={15} />
            <input
              type="text"
              placeholder="Search people..."
              value={searchQ}
              onChange={handleSearchInput}
              onFocus={() => setShowSearch(true)}
              className="input-base pl-9 py-2 text-sm"
            />
            {searchQ && (
              <button
                onClick={() => { setSearchQ(''); setSearchResults([]); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-white"
              >
                <FiX size={14} />
              </button>
            )}
          </div>

          {/* Search Dropdown */}
          {showSearch && (searchQ || searchResults.length > 0) && (
            <div className="absolute top-full mt-2 w-full card shadow-2xl overflow-hidden animate-slide-up">
              {searching ? (
                <div className="p-4 text-center text-[var(--text-muted)] text-sm">Searching…</div>
              ) : searchResults.length > 0 ? (
                <ul>
                  {searchResults.map((u) => (
                    <li key={u._id}>
                      <Link
                        href={`/profile/${u.username}`}
                        onClick={() => { setShowSearch(false); setSearchQ(''); setSearchResults([]); }}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--bg-hover)] transition-colors"
                      >
                        <Avatar src={u.avatar} name={u.displayName} size={32} />
                        <div>
                          <p className="text-sm font-medium text-[var(--text-primary)]">{u.displayName}</p>
                          <p className="text-xs text-[var(--text-muted)]">@{u.username}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : searchQ.length >= 2 ? (
                <div className="p-4 text-center text-[var(--text-muted)] text-sm">No users found</div>
              ) : null}
            </div>
          )}
        </div>

        {/* Nav Actions */}
        <div className="flex items-center gap-1">
          <Link href="/feed" className="btn-ghost p-2.5 rounded-xl hidden sm:flex">
            <FiHome size={20} />
          </Link>

          {user ? (
            <div className="relative" ref={dropRef}>
              <button
                onClick={() => setShowDropdown((p) => !p)}
                className="flex items-center gap-2 ml-1 p-1.5 rounded-xl hover:bg-[var(--bg-hover)] transition-colors"
              >
                <Avatar src={user.avatar} name={user.displayName} size={34} />
              </button>

              {showDropdown && (
                <div className="absolute right-0 top-full mt-2 w-56 card shadow-2xl overflow-hidden animate-slide-up">
                  <div className="px-4 py-3 border-b border-[var(--border)]">
                    <p className="font-semibold text-sm text-[var(--text-primary)]">{user.displayName}</p>
                    <p className="text-xs text-[var(--text-muted)]">@{user.username}</p>
                  </div>
                  <ul className="py-1">
                    <li>
                      <Link
                        href={`/profile/${user.username}`}
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
                      >
                        <FiUser size={15} /> My Profile
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/settings"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
                      >
                        <FiSettings size={15} /> Settings
                      </Link>
                    </li>
                    <li className="border-t border-[var(--border)] mt-1 pt-1">
                      <button
                        onClick={logout}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors w-full text-left"
                      >
                        <FiLogOut size={15} /> Sign out
                      </button>
                    </li>
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="btn-ghost text-sm">Sign in</Link>
              <Link href="/signup" className="btn-primary text-sm py-2">Join</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
