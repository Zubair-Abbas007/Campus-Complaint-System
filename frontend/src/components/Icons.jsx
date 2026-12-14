/**
 * All app icons as clean inline SVGs.
 * Usage: <IconPending size={18} color="#64748b" />
 */

const ic = (path, viewBox = '0 0 24 24') =>
  ({ size = 18, color = 'currentColor', style = {} }) => (
    <svg
      width={size} height={size}
      viewBox={viewBox}
      fill="none"
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'inline-block', flexShrink: 0, verticalAlign: 'middle', ...style }}
    >
      {path}
    </svg>
  );

/* ── Status ──────────────────────────────────────────────────── */

// Pending — clock
export const IconPending = ic(
  <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>
);

// In Progress — spinning cog
export const IconInProgress = ic(
  <>
    <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
    <circle cx="12" cy="12" r="3"/>
  </>
);

// Resolved — circle check
export const IconResolved = ic(
  <><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></>
);

/* ── Priority ─────────────────────────────────────────────────── */

// Low — arrow down in circle
export const IconLow = ic(
  <><circle cx="12" cy="12" r="10"/><polyline points="8 12 12 16 16 12"/><line x1="12" y1="8" x2="12" y2="16"/></>
);

// Medium — equal / pause
export const IconMedium = ic(
  <><line x1="5" y1="9" x2="19" y2="9"/><line x1="5" y1="15" x2="19" y2="15"/></>
);

// High — alert triangle
export const IconHigh = ic(
  <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>
);

/* ── Category (same as CategoryIcon but exported here too) ───── */

// Classroom — presentation screen
export const IconClassroom = ic(
  <><rect x="2" y="3" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M7 8h10M7 11h6"/></>
);

// Laboratory — flask
export const IconLaboratory = ic(
  <><path d="M9 3h6M9 3v7L4.5 18a1 1 0 00.9 1.5h13.2a1 1 0 00.9-1.5L15 10V3"/><path d="M6.5 15h11"/></>
);

// Furniture — chair
export const IconFurniture = ic(
  <><path d="M6 20v-6M18 20v-6"/><path d="M4 14h16"/><path d="M6 14V8a2 2 0 012-2h8a2 2 0 012 2v6"/></>
);

// Electricity — lightning bolt
export const IconElectricity = ic(
  <path d="M13 2L4.5 13.5H12L11 22L19.5 10.5H12L13 2z"/>
);

// Internet — wifi
export const IconInternet = ic(
  <>
    <path d="M5 12.55a11 11 0 0114.08 0"/>
    <path d="M1.42 9a16 16 0 0121.16 0"/>
    <path d="M8.53 16.11a6 6 0 016.95 0"/>
    <circle cx="12" cy="20" r="1" fill="currentColor" stroke="none"/>
  </>
);

/* ── Stats / general ──────────────────────────────────────────── */

// Total complaints — document stack
export const IconTotal = ic(
  <><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></>
);

// Submit / new — plus circle
export const IconSubmit = ic(
  <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></>
);

// Manage / wrench
export const IconManage = ic(
  <><path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/></>
);

/* ── lookup maps used by badges ───────────────────────────────── */

export const STATUS_ICON = {
  'Pending':     IconPending,
  'In Progress': IconInProgress,
  'Resolved':    IconResolved,
};

export const STATUS_COLOR = {
  'Pending':     '#94a3b8',
  'In Progress': '#818cf8',
  'Resolved':    '#34d399',
};

export const PRIORITY_ICON = {
  Low:    IconLow,
  Medium: IconMedium,
  High:   IconHigh,
};

export const PRIORITY_COLOR = {
  Low:    '#34d399',
  Medium: '#fbbf24',
  High:   '#f87171',
};

export const CATEGORY_ICON = {
  Classroom:   IconClassroom,
  Laboratory:  IconLaboratory,
  Furniture:   IconFurniture,
  Electricity: IconElectricity,
  Internet:    IconInternet,
};

export const CATEGORY_COLOR = {
  Classroom:   '#818cf8',
  Laboratory:  '#34d399',
  Furniture:   '#fbbf24',
  Electricity: '#f87171',
  Internet:    '#60a5fa',
};

export const CATEGORY_BG = {
  Classroom:   'rgba(99,102,241,0.12)',
  Laboratory:  'rgba(16,185,129,0.12)',
  Furniture:   'rgba(245,158,11,0.12)',
  Electricity: 'rgba(239,68,68,0.12)',
  Internet:    'rgba(59,130,246,0.12)',
};
