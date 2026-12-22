import {
  STATUS_ICON, STATUS_COLOR,
  PRIORITY_ICON, PRIORITY_COLOR,
} from './Icons';

const STATUS_BG = {
  'Pending':     'rgba(100,116,139,0.1)',
  'In Progress': 'rgba(99,102,241,0.1)',
  'Resolved':    'rgba(16,185,129,0.1)',
};

const PRIORITY_BG = {
  Low:    'rgba(16,185,129,0.1)',
  Medium: 'rgba(245,158,11,0.1)',
  High:   'rgba(239,68,68,0.1)',
};

export function StatusBadge({ s }) {
  const Icon  = STATUS_ICON[s];
  const color = STATUS_COLOR[s]  || '#94a3b8';
  const bg    = STATUS_BG[s]     || 'rgba(100,116,139,0.1)';

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '0.24rem 0.65rem',
      background: bg,
      border: `1px solid ${color}44`,
      borderRadius: 999,
      fontSize: '0.72rem', fontWeight: 700,
      color,
      letterSpacing: '0.03em',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale',
    }}>
      {Icon && <Icon size={12} color={color} />}
      {s}
    </span>
  );
}

export function PriorityBadge({ p }) {
  const Icon  = PRIORITY_ICON[p];
  const color = PRIORITY_COLOR[p] || '#94a3b8';
  const bg    = PRIORITY_BG[p]    || 'rgba(100,116,139,0.1)';

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '0.24rem 0.65rem',
      background: bg,
      border: `1px solid ${color}44`,
      borderRadius: 999,
      fontSize: '0.72rem', fontWeight: 700,
      color,
      letterSpacing: '0.03em',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale',
    }}>
      {Icon && <Icon size={12} color={color} />}
      {p}
    </span>
  );
}
