import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AuthInput, { IconEmail, IconLock } from '../components/AuthInput';

export default function Login() {
  const navigate = useNavigate();

  // Each role stores its own email/password independently
  const [role,  setRole]  = useState('student');
  const [forms, setForms] = useState({
    student: { email: '', password: '' },
    admin:   { email: '', password: '' },
  });
  const [errors,   setErrors]   = useState({ student: {}, admin: {} });
  const [apiError, setApiError] = useState('');
  const [loading,  setLoading]  = useState(false);

  const form   = forms[role];
  const ferrs  = errors[role];

  const setField = (field, value) => {
    setForms(f => ({ ...f, [role]: { ...f[role], [field]: value } }));
    setErrors(er => ({ ...er, [role]: { ...er[role], [field]: '' } }));
    setApiError('');
  };

  const switchRole = (r) => {
    setRole(r);
    setApiError('');
    // other role's form values are untouched
  };

  const validate = () => {
    const errs = {};
    if (!form.email.trim())                     errs.email    = 'Email address is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email    = 'Enter a valid email address.';
    if (!form.password)                         errs.password = 'Password is required.';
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
            ? 'This is a student account — switch to the Student tab.'
            : 'This is an admin account — switch to the Admin tab.'
        );
        setLoading(false);
        return;
      }
      localStorage.setItem('token', data.token);
      localStorage.setItem('user',  JSON.stringify(data.user));
      navigate(data.user.role === 'admin' ? '/admin' : '/student');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed.';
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

  return (
    <div className="auth-wrapper">
      <div className="auth-card">

        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">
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

        {/* Role switcher */}
        <div className="role-tabs">
          <button type="button" className={`role-tab ${role === 'student' ? 'active' : ''}`}
            onClick={() => switchRole('student')}>
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0v6m0-6l-3.5 2m3.5-2l3.5 2"/>
            </svg>
            Student
          </button>
          <button type="button" className={`role-tab ${role === 'admin' ? 'active' : ''}`}
            onClick={() => switchRole('admin')}>
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
            </svg>
            Admin
          </button>
        </div>

        {/* API error */}
        {apiError && (
          <div className="auth-banner error">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20" style={{flexShrink:0,marginTop:1}}>
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
            </svg>
            {apiError}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>

          {/* Email field */}
          <div className="form-group">
            <label>Email Address</label>
            <AuthInput
              name="email"
              type="email"
              value={form.email}
              onChange={e => setField('email', e.target.value)}
              placeholder={role === 'admin' ? 'admin@campus.com' : 'you@university.edu'}
              hasError={!!ferrs.email}
              icon={IconEmail}
            />
            {ferrs.email && (
              <span className="field-error">
                <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
                {ferrs.email}
              </span>
            )}
          </div>

          {/* Password field */}
          <div className="form-group">
            <label>Password</label>
            <AuthInput
              name="password"
              value={form.password}
              onChange={e => setField('password', e.target.value)}
              placeholder="••••••••"
              hasError={!!ferrs.password}
              icon={IconLock}
              isPassword
            />
            {ferrs.password && (
              <span className="field-error">
                <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/></svg>
                {ferrs.password}
              </span>
            )}
          </div>

          <button className="btn-auth" type="submit" disabled={loading}>
            {loading
              ? <span style={{ display:'flex', alignItems:'center', gap:'0.5rem', justifyContent:'center' }}>
                  <span className="btn-spinner" /> Signing in…
                </span>
              : `Sign in as ${role === 'admin' ? 'Admin' : 'Student'}`
            }
          </button>
        </form>

        {role === 'student' && (
          <div className="auth-footer">
            Don't have an account? <Link to="/register">Create one</Link>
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
