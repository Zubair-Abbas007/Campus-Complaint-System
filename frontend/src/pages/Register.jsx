import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AuthInput, { IconEmail, IconLock, IconUser } from '../components/AuthInput';

export default function Register() {
  const navigate = useNavigate();
  const [form,     setForm]     = useState({ name: '', email: '', password: '' });
  const [errors,   setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(er => ({ ...er, [e.target.name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim())    errs.name = 'Full name is required.';
    if (!form.email.trim())   errs.email = 'Email address is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email address.';
    if (!form.password)       errs.password = 'Password is required.';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user',  JSON.stringify(data.user));
      navigate('/student');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      if (msg.toLowerCase().includes('email')) {
        setErrors(er => ({ ...er, email: 'This email is already registered.' }));
      } else {
        setApiError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const pwStrength = () => {
    const p = form.password;
    if (!p) return null;
    if (p.length < 6)  return { label: 'Too short', color: '#ef4444', width: '25%' };
    if (p.length < 8)  return { label: 'Weak',      color: '#f59e0b', width: '50%' };
    if (p.length < 12) return { label: 'Good',      color: '#3b82f6', width: '75%' };
    return               { label: 'Strong',    color: '#10b981', width: '100%' };
  };
  const strength = pwStrength();

  const ErrIcon = () => (
    <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
    </svg>
  );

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

        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Register as a student to submit complaints</p>

        {apiError && (
          <div className="auth-banner error">
            <svg width="14" height="14" fill="currentColor" viewBox="0 0 20 20" style={{flexShrink:0,marginTop:1}}>
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
            </svg>
            {apiError}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>

          {/* Name */}
          <div className="form-group">
            <label>Full Name</label>
            <AuthInput
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Ali Khan"
              hasError={!!errors.name}
              icon={IconUser}
            />
            {errors.name && <span className="field-error"><ErrIcon /> {errors.name}</span>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label>Email Address</label>
            <AuthInput
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="ali@university.edu"
              hasError={!!errors.email}
              icon={IconEmail}
            />
            {errors.email && <span className="field-error"><ErrIcon /> {errors.email}</span>}
          </div>

          {/* Password */}
          <div className="form-group">
            <label>Password</label>
            <AuthInput
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Min. 6 characters"
              hasError={!!errors.password}
              icon={IconLock}
              isPassword
            />
            {/* Strength bar */}
            {strength && (
              <div style={{ marginTop: '0.4rem' }}>
                <div style={{ height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: strength.width, background: strength.color, borderRadius: 2, transition: 'width 0.3s, background 0.3s' }} />
                </div>
                <span style={{ fontSize: '0.72rem', color: strength.color, marginTop: '0.2rem', display: 'block' }}>
                  {strength.label}
                </span>
              </div>
            )}
            {errors.password && <span className="field-error"><ErrIcon /> {errors.password}</span>}
          </div>

          <button className="btn-auth" type="submit" disabled={loading}>
            {loading
              ? <span style={{ display:'flex', alignItems:'center', gap:'0.5rem', justifyContent:'center' }}>
                  <span className="btn-spinner" /> Creating account…
                </span>
              : 'Create Student Account'
            }
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
