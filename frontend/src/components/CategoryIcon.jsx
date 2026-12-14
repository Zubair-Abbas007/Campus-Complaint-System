import { CATEGORY_ICON, CATEGORY_COLOR, CATEGORY_BG } from './Icons';

/** Coloured square box with the category SVG icon inside */
export default function CategoryIcon({ name, size = 20, boxSize = 38, style = {} }) {
  const Icon  = CATEGORY_ICON[name];
  const color = CATEGORY_COLOR[name] || '#94a3b8';
  const bg    = CATEGORY_BG[name]    || 'rgba(100,116,139,0.1)';

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: boxSize, height: boxSize,
      borderRadius: 10,
      background: bg,
      border: `1px solid ${color}33`,
      flexShrink: 0,
      ...style,
    }}>
      {Icon ? <Icon size={size} color={color} /> : <span>📌</span>}
    </span>
  );
}

/** Inline chip — small icon + category name text */
export function CategoryChip({ name }) {
  const Icon  = CATEGORY_ICON[name];
  const color = CATEGORY_COLOR[name] || '#94a3b8';
  const bg    = CATEGORY_BG[name]    || 'rgba(100,116,139,0.1)';

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '0.22rem 0.6rem',
      background: bg,
      border: `1px solid ${color}44`,
      borderRadius: 6,
      fontSize: '0.78rem', fontWeight: 600,
      color,
    }}>
      {Icon && <Icon size={13} color={color} />}
      {name}
    </span>
  );
}
