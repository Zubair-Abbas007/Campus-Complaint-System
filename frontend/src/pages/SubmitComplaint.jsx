import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import CategoryIcon from '../components/CategoryIcon';
import { IconLow, IconMedium, IconHigh, IconPending, IconInProgress, IconResolved, PRIORITY_COLOR } from '../components/Icons';
import api from '../api/axios';

const PRIORITIES = [
  { value: 'Low',    label: 'Low',    Icon: IconLow,    desc: 'Minor, not urgent' },
  { value: 'Medium', label: 'Medium', Icon: IconMedium, desc: 'Needs attention soon' },
  { value: 'High',   label: 'High',   Icon: IconHigh,   desc: 'Urgent — affecting work' },
];

export default function SubmitComplaint() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form,    setForm]    = useState({ categoryId: '', title: '', description: '', location: '', priority: '' });
  const [errors,  setErrors]  = useState({});
  const [apiError, setApiError] = useState('');
  const [success,  setSuccess]  = useState('');
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    api.get('/auth/categories')
      .then(({ data }) => setCategories(data))
      .catch(() => setCategories([
        { _id: 'c1', name: 'Classroom'   },
        { _id: 'c2', name: 'Laboratory'  },
        { _id: 'c3', name: 'Furniture'   },
        { _id: 'c4', name: 'Electricity' },
        { _id: 'c5', name: 'Internet'    },
      ]));
  }, []);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(er => ({ ...er, [e.target.name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.categoryId)         errs.categoryId   = 'Please select a category.';
    if (!form.title.trim())       errs.title        = 'Title is required.';
    if (!form.description.trim()) errs.description  = 'Description is required.';
    if (!form.priority)           errs.priority     = 'Please select a priority level.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(''); setSuccess('');
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await api.post('/complaints', form);
      setSuccess('✅ Complaint submitted successfully! Redirecting…');
      setForm({ categoryId: '', title: '', description: '', location: '', priority: '' });
      setTimeout(() => navigate('/student'), 1800);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const CATEGORY_NAMES = ['Classroom', 'Laboratory', 'Furniture', 'Electricity', 'Internet'];

  return (
    <>
      <Navbar />
      <div className="page">

        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/student">My Complaints</Link>
          <span className="breadcrumb-sep">›</span>
          <span>New Complaint</span>
        </div>

        <div className="page-header">
          <div>
            <h1 className="page-title">Submit a Complaint</h1>
            <p className="page-subtitle">Describe the issue in detail so it can be addressed promptly</p>
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', alignItems: 'start' }}>

          {/* Form */}
          <div className="card">
            {apiError && (
              <div className="alert alert-error">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                {apiError}
              </div>
            )}
            {success && (
              <div className="alert alert-success">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>

            {/* Category — SVG icon tile picker */}
              <div className="form-group">
                <label>Category *</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.6rem' }}>
                  {categories.map(c => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => { setForm(f => ({ ...f, categoryId: c._id })); setErrors(er => ({ ...er, categoryId: '' })); }}
                      style={{
                        padding: '0.65rem 0.5rem',
                        border: `2px solid ${form.categoryId === c._id ? 'var(--indigo-500)' : 'var(--border)'}`,
                        borderRadius: 'var(--radius)',
                        background: form.categoryId === c._id ? 'rgba(99,102,241,0.07)' : 'var(--surface)',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        textAlign: 'center',
                        transition: 'all 0.18s',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem',
                      }}
                    >
                      <CategoryIcon name={c.name} size={18} boxSize={34} />
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: form.categoryId === c._id ? 'var(--indigo-700)' : 'var(--text-secondary)' }}>
                        {c.name}
                      </span>
                    </button>
                  ))}
                </div>
                {errors.categoryId && (
                  <span className="field-error">
                    <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                    {errors.categoryId}
                  </span>
                )}
              </div>

              {/* Title */}
              <div className="form-group">
                <label htmlFor="title">Complaint Title *</label>
                <input
                  id="title" name="title"
                  value={form.title} onChange={handleChange}
                  placeholder="e.g. Broken projector in Room 101"
                  style={errors.title ? { borderColor: 'var(--danger)' } : {}}
                />
                {errors.title && (
                  <span className="field-error">
                    <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                    {errors.title}
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="form-group">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description" name="description"
                  value={form.description} onChange={handleChange}
                  placeholder="Describe the problem in detail — what is broken, since when, what impact it has…"
                  rows={5}
                  style={errors.description ? { borderColor: 'var(--danger)' } : {}}
                />
                {errors.description && (
                  <span className="field-error">
                    <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                    {errors.description}
                  </span>
                )}
              </div>

              {/* Location */}
              <div className="form-group">
                <label htmlFor="location">Location <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
                <input
                  id="location" name="location"
                  value={form.location} onChange={handleChange}
                  placeholder="e.g. Building A, Lab 3, Room 204"
                />
              </div>

              {/* Priority — visual toggle buttons */}
              <div className="form-group">
                <label>Priority *</label>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  {PRIORITIES.map(p => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => { setForm(f => ({ ...f, priority: p.value })); setErrors(er => ({ ...er, priority: '' })); }}
                      style={{
                        flex: 1,
                        padding: '0.65rem 0.5rem',
                        border: `2px solid ${form.priority === p.value
                          ? p.value === 'Low' ? '#10b981' : p.value === 'Medium' ? '#f59e0b' : '#ef4444'
                          : 'var(--border)'}`,
                        borderRadius: 'var(--radius)',
                        background: form.priority === p.value
                          ? p.value === 'Low' ? 'rgba(16,185,129,0.08)' : p.value === 'Medium' ? 'rgba(245,158,11,0.08)' : 'rgba(239,68,68,0.08)'
                          : 'var(--surface)',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        textAlign: 'center',
                        transition: 'all 0.2s',
                      }}
                    >
                      <div style={{ marginBottom: '0.25rem', display: 'flex', justifyContent: 'center' }}>
                        <p.Icon size={22} color={PRIORITY_COLOR[p.value]} />
                      </div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text)' }}>{p.label}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.1rem', lineHeight: 1.3 }}>{p.desc}</div>
                    </button>
                  ))}
                </div>
                {errors.priority && (
                  <span className="field-error">
                    <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                    {errors.priority}
                  </span>
                )}
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }}
                  onClick={() => navigate('/student')}>
                  <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
                  </svg>
                  Cancel
                </button>
                <button className="btn btn-primary" style={{ flex: 2 }} type="submit" disabled={loading}>
                  {loading
                    ? <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                        Submitting…
                      </span>
                    : <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <line x1="22" y1="2" x2="11" y2="13"/>
                          <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                        </svg>
                        Submit Complaint
                      </span>
                  }
                </button>
              </div>
            </form>
          </div>

          {/* Tips sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card" style={{ background: 'linear-gradient(135deg,rgba(99,102,241,0.06),rgba(59,130,246,0.06))', border: '1px solid rgba(99,102,241,0.15)' }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '0.75rem', color: '#6d28d9', display:'flex', alignItems:'center', gap:6 }}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#6d28d9" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                Tips for a good complaint
              </h3>
              <ul style={{ paddingLeft: '1.1rem', fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                <li>Be specific about the issue location</li>
                <li>Mention when the problem started</li>
                <li>Describe how it affects your work</li>
                <li>Use High priority only for urgent issues</li>
              </ul>
            </div>

            <div className="card">
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text)', display:'flex', alignItems:'center', gap:6 }}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                Status Flow
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {[
                  { Icon: IconPending,    color: '#94a3b8', label: 'Pending',     desc: 'Complaint received'  },
                  { Icon: IconInProgress, color: '#818cf8', label: 'In Progress', desc: 'Being worked on'     },
                  { Icon: IconResolved,   color: '#34d399', label: 'Resolved',    desc: 'Issue fixed'         },
                ].map(({ Icon, color, label, desc }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem' }}>
                    <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:26, height:26, borderRadius:6, background:`${color}18`, flexShrink:0 }}>
                      <Icon size={14} color={color} />
                    </span>
                    <span style={{ fontWeight: 600, color: 'var(--text)', minWidth: 80 }}>{label}</span>
                    <span style={{ color: 'var(--text-muted)' }}>— {desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
