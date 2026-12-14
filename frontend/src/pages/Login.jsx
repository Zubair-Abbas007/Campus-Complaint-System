import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Login() {
  const navigate = useNavigate();

  const [role,     setRole]     = useState('student');
  // Each role keeps its own form state so switching tabs never touches the other's fields
  const [forms,    setForms]    = useState({ student: { email: '', password: '' }, admin: { email: '', password: '' } });
  const [errors,   setErrors]   = useState({ student: {}, admin: {} });
  const [apiError, setApiError] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPw,   setShowPw]   = useState(false);

  const form = forms[role];

  const handleChange = (e) => {
    setForms(f => ({ ...f, [role]: { ...f[role], [e.target.name]: e.target.value } }));
    setErrors(er => ({ ...er, [role]: { ...er[role], [e.target.name]: '' } }));
    setApiError('');
  };

  const switchRole = (r) => {
    setRole(r);
    setApiError('');
    setShowPw(false);
    // Do NOT touch the other role's form values
  };

  const validate = () => {
    const errs = {};
    if (!form.email.trim())                      errs.email    = 'Email address is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email))  errs.email    = 'Enter a valid email address.';
    if (!form.password)                          errs.password = 'Password is required.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(er => ({ ...er, [role]: errs }));
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);

      if (data.user.role !== role) {
        setApiError(
          role === 'admin'
            ? 'This is a student account. Switch to the Student tab.'
            : 'This is an admin account. Switch to the Admin tab.'
        );
        setLoading(false);
        return;
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user',  JSON.stringify(data.user));
      navigate(data.user.role === 'admin' ? '/admin' : '/student');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      if (msg.toLowerCase().includes('email') || msg.toLowerCase().includes('user')) {
        setErrors(er => ({ ...er, [role]: { ...er[role], email: 'No account found with this email.' } }));
      } else if (msg.toLowerCase().includes('password')) {
        setErrors(er => ({ ...er, [role]: { ...er[role], password: 'Incorrect password.' } }));
      } else {
        setApiError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const fieldErrors = errors[role];

  return (
    <div className="auth-wrapper">
      <div className="auth-card">

        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">
            {/* Campus building SVG */}
            <svg width="26" height="26" viewBox="0 0 48 48" fill="none">
              <rect x="6" y="22" width="36" height="22" rx="2" fill="white" fillOpacity="0.95"/>
              <polygon points="4,24 24,8 44,24" fill="white"/>
              <rect x="14" y="28" width="8" height="8" rx="1" fill="#7c3aed"/>
              <rect x="26" y="28" width="8" height="8" rx="1" fill="#7c3aed"/>
              <rect x="19" y="34" width="10" height="10" rx="1" fill="#5b21b6"/>
              <line x1="24" y1="8" x2="24" y2="3" stroke="white" strokeWidth="2"/>
              <rect x="24" y="3" width="7" height="4" rx="1" fill="#fbbf24"/>
            </svg>
          </div>
          <div className="auth-logo-text">
            <strong>Campus Complaint System</strong>
            <span>University Management Portal</span>
          </div>
        </div>

        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to continue to your dashboard</p>

        {/* Role switcher — switching does NOT clear the other tab's fields */}
        <div className="role-tabs">
          <button
            type="button"
            className={`role-tab ${role === 'student' ? 'active' : ''}`}
            onClick={() => switchRole('student')}
          >
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 14l9-5-9-5-9 5 9 5zm0 0v6m0-6l-3.5 2m3.5-2l3.5 2"/>
            </svg>
            Student
          </button>
          <button
            type="button"
            className={`role-tab ${role === 'admin' ? 'active' : ''}`}
            onClick={() => switchRole('admin')}
          >
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
            </svg>
            Admin
          </button>
        </div>

        {/* API error banner */}
        {apiError && (
          <div className="auth-banner error">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20" style={{flexShrink:0,marginTop:1}}>
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
            </svg>
            {apiError}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>

          {/* Email */}
          <div className="form-group">
            <label>Email Address</label>
            <div className="input-wrap">
              <span className="input-icon">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                </svg>
              </span>
              <input
                name="email" type="email"
                value={form.email}
                onChange={handleChange}
                placeholder={role === 'admin' ? 'admin@campus.com' : 'you@university.edu'}
                autoComplete="off"
                className={fieldErrors.email ? 'input-error' : ''}
              />
            </div>
            {fieldErrors.email && (
              <span className="field-error">
                <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
                {fieldErrors.email}
              </span>
            )}
          </div>

          {/* Password */}
          <div className="form-group">
            <label>Password</label>
            <div className="input-wrap">
              <span className="input-icon">
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                </svg>
              </span>
              <input
                name="password"
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                autoComplete="off"
                className={fieldErrors.password ? 'input-error' : ''}
                style={{ paddingRight: '2.75rem' }}
              />
              <button type="button" className="pw-toggle" onClick={() => setShowPw(v => !v)}
                tabIndex={-1} aria-label={showPw ? 'Hide password' : 'Show password'}>
                {showPw
                  ? <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/></svg>
                  : <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                }
              </button>
            </div>
            {fieldErrors.password && (
              <span className="field-error">
                <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
                {fieldErrors.password}
              </span>
            )}
          </div>

          <button className="btn-auth" type="submit" disabled={loading}>
            {loading
              ? <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                  <span className="btn-spinner" />
                  Signing in…
                </span>
              : `Sign in as ${role === 'admin' ? 'Admin' : 'Student'}`
            }
          </button>
        </form>

        {role === 'student' && (
          <div className="auth-footer">
            Don't have an account?{' '}
            <Link to="/register">Create one</Link>
          </div>
        )}
        {role === 'admin' && (
          <div className="auth-footer" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Admin accounts are created by the system administrator.
          </div>
        )}
      </div>
    </div>
  );
}
