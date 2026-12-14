/**
 * Clean SVG icons for each complaint category.
 * No emoji — proper vector icons that render crisply at all sizes.
 */

const icons = {
  Classroom: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {/* Blackboard / presentation screen */}
      <rect x="2" y="3" width="20" height="13" rx="2"/>
      <path d="M8 21h8M12 17v4"/>
      <path d="M7 8h10M7 11h6"/>
    </svg>
  ),

  Laboratory: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {/* Flask / beaker */}
      <path d="M9 3h6M9 3v7L4.5 18a1 1 0 00.9 1.5h13.2a1 1 0 00.9-1.5L15 10V3"/>
      <path d="M6.5 15h11"/>
    </svg>
  ),

  Furniture: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {/* Chair */}
      <path d="M6 20v-6M18 20v-6"/>
      <path d="M4 14h16"/>
      <path d="M6 14V8a2 2 0 012-2h8a2 2 0 012 2v6"/>
    </svg>
  ),

  Electricity: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {/* Lightning bolt */}
      <path d="M13 2L4.5 13.5H12L11 22L19.5 10.5H12L13 2z"/>
    </svg>
  ),

  Internet: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {/* WiFi signal */}
      <path d="M5 12.55a11 11 0 0114.08 0"/>
      <path d="M1.42 9a16 16 0 0121.16 0"/>
      <path d="M8.53 16.11a6 6 0 016.95 0"/>
      <circle cx="12" cy="20" r="1" fill={color} stroke="none"/>
    </svg>
  ),
};

// Colour palette per category
const palette = {
  Classroom:   { bg: 'rgba(99,102,241,0.12)',  color: '#6366f1', border: 'rgba(99,102,241,0.25)' },
  Laboratory:  { bg: 'rgba(16,185,129,0.12)',  color: '#059669', border: 'rgba(16,185,129,0.25)' },
  Furniture:   { bg: 'rgba(245,158,11,0.12)',  color: '#d97706', border: 'rgba(245,158,11,0.25)' },
  Electricity: { bg: 'rgba(239,68,68,0.12)',   color: '#dc2626', border: 'rgba(239,68,68,0.25)'  },
  Internet:    { bg: 'rgba(59,130,246,0.12)',   color: '#2563eb', border: 'rgba(59,130,246,0.25)' },
};

/**
 * <CategoryIcon name="Classroom" size={32} boxSize={44} />
 * Renders a coloured rounded-square container with the SVG icon inside.
 */
export default function CategoryIcon({ name, size = 20, boxSize = 38, style = {} }) {
  const Icon = icons[name];
  const pal  = palette[name] || { bg: 'rgba(100,116,139,0.1)', color: '#64748b', border: 'rgba(100,116,139,0.2)' };

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: boxSize,
      height: boxSize,
      borderRadius: 10,
      background: pal.bg,
      border: `1px solid ${pal.border}`,
      flexShrink: 0,
      ...style,
    }}>
      {Icon ? <Icon size={size} color={pal.color} /> : <span style={{ fontSize: size * 0.75 }}>📌</span>}
    </span>
  );
}

/** Inline chip — small icon + category name text */
export function CategoryChip({ name }) {
  const Icon = icons[name];
  const pal  = palette[name] || { bg: 'rgba(100,116,139,0.1)', color: '#64748b', border: 'rgba(100,116,139,0.2)' };

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '0.22rem 0.6rem',
      background: pal.bg,
      border: `1px solid ${pal.border}`,
      borderRadius: 6,
      fontSize: '0.78rem', fontWeight: 600,
      color: pal.color,
    }}>
      {Icon && <Icon size={13} color={pal.color} />}
      {name}
    </span>
  );
}
