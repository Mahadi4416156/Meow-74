'use client';

const COLORS = [
  'bg-brand-600', 'bg-purple-600', 'bg-pink-600',
  'bg-emerald-600', 'bg-amber-600', 'bg-rose-600',
  'bg-cyan-600', 'bg-indigo-600',
];

function getColor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export default function Avatar({ src, name = '', size = 40, className = '' }) {
  const sizeStyle = { width: size, height: size, minWidth: size, minHeight: size };
  const fontSize  = Math.max(10, Math.floor(size * 0.38));

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={sizeStyle}
        className={`rounded-full object-cover ring-2 ring-[var(--border)] ${className}`}
        onError={(e) => { e.target.style.display = 'none'; }}
      />
    );
  }

  const initials = getInitials(name) || '?';
  const colorClass = getColor(name);

  return (
    <div
      style={{ ...sizeStyle, fontSize }}
      className={`${colorClass} rounded-full flex items-center justify-center font-bold text-white ring-2 ring-[var(--border)] select-none ${className}`}
    >
      {initials}
    </div>
  );
}
