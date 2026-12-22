import { useState } from 'react';

/**
 * A single self-contained dark-background auth input.
 * Handles icon, password toggle, error state.
 * Background stays #0d0b1e in ALL states — idle, focus, text, password.
 */

const EyeOpen = () => (
  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
    <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
  </svg>
);

const EyeOff = () => (
  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029"/>
    <path d="M9.878 9.878a3 3 0 104.243 4.243"/>
    <path d="M9.88 9.88L3 3m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
  </svg>
);

// Icon components
export const IconEmail = () => (
  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
  </svg>
);

export const IconLock = () => (
  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
  </svg>
);

export const IconUser = () => (
  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
  </svg>
);

const DARK_BG    = '#0d0b1e';
const TEXT_COLOR = 'rgba(200, 195, 230, 0.75)'; /* soft muted lavender — not sharp white */

export default function AuthInput({
  name,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  hasError = false,
  icon: Icon,
  isPassword = false,
}) {
  const [showText, setShowText] = useState(false);

  const inputType = isPassword ? (showText ? 'text' : 'password') : type;

  // Browser autocomplete hint — email gets saved emails, password gets saved passwords
  const autoCompleteValue = isPassword
    ? (name === 'password' ? 'current-password' : 'new-password')
    : type === 'email' ? 'email'
    : name === 'name' ? 'name'
    : 'on';

  // Inline styles applied directly — not affected by cascade or browser resets
  const inputStyle = {
    display: 'block',
    width: '100%',
    // left: icon(16px) at 0.88rem + 0.5rem gap = 2.63rem; right: eye at 2.5rem or 0.9rem
    paddingTop: '0.76rem',
    paddingBottom: '0.76rem',
    paddingLeft: '2.6rem',
    paddingRight: isPassword ? '2.75rem' : '0.9rem',
    backgroundColor: DARK_BG,
    color: TEXT_COLOR,
    border: `1.5px solid ${hasError ? '#ef4444' : 'rgba(255,255,255,0.15)'}`,
    borderRadius: '10px',
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    outline: 'none',
    boxSizing: 'border-box',
    caretColor: '#a78bfa',
    // No background transition — ever
    transition: 'border-color 0.18s ease, box-shadow 0.18s ease',
    WebkitTextFillColor: 'rgba(200, 195, 230, 0.75)',
  };

  return (
    <div style={{ position: 'relative', display: 'block' }}>

      {/* Left icon — rendered as a sibling div, NOT inside input */}
      {Icon && (
        <div style={{
          position: 'absolute',
          left: '0.88rem',
          top: '50%',
          transform: 'translateY(-50%)',
          color: 'rgba(255,255,255,0.38)',
          display: 'flex',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 2,
          lineHeight: 1,
        }}>
          <Icon />
        </div>
      )}

      <input
        name={name}
        type={inputType}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoCompleteValue}
        spellCheck={false}
        style={inputStyle}
        className={hasError ? 'auth-input-error' : ''}
        // onFocus/onBlur to add focus ring via inline style manipulation
        onFocus={e => {
          e.target.style.backgroundColor = DARK_BG;
          e.target.style.borderColor = hasError ? '#ef4444' : '#a78bfa';
          e.target.style.boxShadow = hasError
            ? '0 0 0 3px rgba(239,68,68,0.2)'
            : '0 0 0 3px rgba(167,139,250,0.2)';
        }}
        onBlur={e => {
          e.target.style.backgroundColor = DARK_BG;
          e.target.style.borderColor = hasError ? '#ef4444' : 'rgba(255,255,255,0.15)';
          e.target.style.boxShadow = 'none';
        }}
      />

      {/* Eye toggle for password fields */}
      {isPassword && (
        <button
          type="button"
          onClick={() => setShowText(v => !v)}
          tabIndex={-1}
          aria-label={showText ? 'Hide password' : 'Show password'}
          style={{
            position: 'absolute',
            right: '0.72rem',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'rgba(255,255,255,0.4)',
            display: 'flex',
            alignItems: 'center',
            padding: '0.2rem',
            zIndex: 3,
            lineHeight: 1,
            transition: 'color 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.85)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}
        >
          {showText ? <EyeOff /> : <EyeOpen />}
        </button>
      )}
    </div>
  );
}
