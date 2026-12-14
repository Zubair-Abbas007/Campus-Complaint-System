import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { CategoryChip } from '../components/CategoryIcon';
import { StatusBadge, PriorityBadge } from '../components/Badges';
import api from '../api/axios';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Resolved'];

export default function AdminComplaintDetail() {
  const { id } = useParams();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [status,  setStatus]  = useState('');
  const [remarks, setRemarks] = useState('');
  const [saving,  setSaving]  = useState(false);
  const [saveMsg, setSaveMsg] = useState('');
  const [saveErr, setSaveErr] = useState('');

  const loadDetail = () =>
    api.get(`/admin/complaints/${id}`)
      .then(({ data }) => {
        setData(data);
        setStatus(data.complaint.status);
        setRemarks(data.complaint.remarks || '');
      })
      .catch(() => setError('Could not load complaint.'))
      .finally(() => setLoading(false));

  useEffect(() => { loadDetail(); }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveMsg(''); setSaveErr('');
    setSaving(true);
    try {
      await api.patch(`/admin/complaints/${id}`, { status, remarks });
      setSaveMsg('Changes saved successfully.');
      loadDetail();
      setTimeout(() => setSaveMsg(''), 3500);
    } catch (err) {
      setSaveErr(err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <>
      <Navbar />
      <div className="loading-wrap" style={{ minHeight: 'calc(100vh - 64px)' }}>
        <div className="spinner" />
        <p>Loading complaint…</p>
      </div>
    </>
  );

  if (error) return (
    <>
      <Navbar />
      <div className="page">
        <div className="alert alert-error">{error}</div>
        <Link to="/admin" className="btn btn-secondary">← Back to Dashboard</Link>
      </div>
    </>
  );

  const { complaint, history } = data;

  return (
    <>
      <Navbar />
      <div className="page">

        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/admin">Dashboard</Link>
          <span className="breadcrumb-sep">›</span>
          <span>Complaint Detail</span>
        </div>

        {/* Page header */}
        <div className="page-header">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 className="page-title" style={{ wordBreak: 'break-word' }}>{complaint.title}</h1>
            <p className="page-subtitle">
              Submitted by <strong>{complaint.student?.name}</strong>
              <span style={{ color: 'var(--text-muted)' }}> · {complaint.student?.email}</span>
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexShrink: 0 }}>
            <PriorityBadge p={complaint.priority} />
            <StatusBadge   s={complaint.status} />
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)' }}>

          {/* ── Left column ───────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

            {/* Complaint info card */}
            <div className="card">
              <div className="detail-section">
                <h3>Complaint Details</h3>
                <div className="detail-row">
                  <span className="dr-label">
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{marginRight:4,verticalAlign:'middle'}}><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>
                    Category
                  </span>
                  <CategoryChip name={complaint.category?.name} />
                </div>
                <div className="detail-row">
                  <span className="dr-label">
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{marginRight:4,verticalAlign:'middle'}}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    Location
                  </span>
                  <span>{complaint.location || <em style={{ color: 'var(--text-muted)' }}>Not specified</em>}</span>
                </div>
                <div className="detail-row">
                  <span className="dr-label">
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{marginRight:4,verticalAlign:'middle'}}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    Submitted
                  </span>
                  <span>{new Date(complaint.createdAt).toLocaleString('en-PK')}</span>
                </div>
                <div className="detail-row">
                  <span className="dr-label">
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{marginRight:4,verticalAlign:'middle'}}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
                    Updated
                  </span>
                  <span>{new Date(complaint.updatedAt).toLocaleString('en-PK')}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>Description</h3>
                <p style={{ fontSize: '0.925rem', lineHeight: 1.75, color: 'var(--text)' }}>
                  {complaint.description}
                </p>
              </div>

              {complaint.remarks && (
                <div className="detail-section" style={{ marginBottom: 0 }}>
                  <h3>Current Remarks</h3>
                  <div className="remarks-box">{complaint.remarks}</div>
                </div>
              )}
            </div>

            {/* Admin action card */}
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg,rgba(99,102,241,0.15),rgba(59,130,246,0.15))', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#6366f1" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                </div>
                <h3 style={{ font: 'inherit', fontSize: '1rem', fontWeight: 700, color: 'var(--text)' }}>
                  Update Complaint
                </h3>
              </div>

              {saveMsg && (
                <div className="alert alert-success">
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  {saveMsg}
                </div>
              )}
              {saveErr && (
                <div className="alert alert-error">
                  <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  {saveErr}
                </div>
              )}

              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label>Update Status</label>
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    {STATUS_OPTIONS.map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStatus(s)}
                        style={{
                          flex: 1, minWidth: 90,
                          padding: '0.55rem 0.5rem',
                          border: `2px solid ${status === s ? 'var(--indigo-500)' : 'var(--border)'}`,
                          borderRadius: 'var(--radius)',
                          background: status === s
                            ? 'linear-gradient(135deg,rgba(99,102,241,0.12),rgba(59,130,246,0.12))'
                            : 'var(--surface)',
                          color: status === s ? 'var(--indigo-700)' : 'var(--text-secondary)',
                          fontWeight: status === s ? 700 : 500,
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                          transition: 'all 0.2s',
                        }}
                      >
                        {{ 'Pending': <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>, 'In Progress': <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><circle cx="12" cy="12" r="3"/></svg>, 'Resolved': <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> }[s]} {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="remarks">Admin Remarks</label>
                  <textarea
                    id="remarks"
                    value={remarks}
                    onChange={e => setRemarks(e.target.value)}
                    placeholder="Add a remark visible to the student…"
                    rows={4}
                  />
                </div>

                <button className="btn btn-primary" type="submit" disabled={saving} style={{ width: '100%' }}>
                  {saving
                    ? <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                        Saving…
                      </span>
                    : <span style={{ display:'flex', alignItems:'center', gap:6 }}>
                        <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>
                        </svg>
                        Save Changes
                      </span>
                  }
                </button>
              </form>
            </div>
          </div>

          {/* ── Right column: Status History ──────────────── */}
          <div>
            <div className="card" style={{ position: 'sticky', top: 'calc(var(--navbar-h) + 1rem)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <div style={{ width: 32, height: 32, background: 'rgba(99,102,241,0.1)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#818cf8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
                <h3 style={{ font: 'inherit', fontSize: '1rem', fontWeight: 700, color: 'var(--text)' }}>
                  Status History
                </h3>
                <span style={{
                  marginLeft: 'auto',
                  background: 'rgba(99,102,241,0.1)', color: 'var(--indigo-700)',
                  borderRadius: 999, padding: '0.1rem 0.55rem',
                  fontSize: '0.72rem', fontWeight: 700,
                }}>
                  {history.length}
                </span>
              </div>

              {history.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No history yet.</p>
              ) : (
                <ul className="timeline">
                  {history.map((h, i) => (
                    <li className="timeline-item" key={h._id} style={{ animationDelay: `${i * 0.07}s` }}>
                      <div className="tl-status">{h.status}</div>
                      <div className="tl-meta">
                        {h.note && <div>{h.note}</div>}
                        <div>by <strong>{h.changedBy?.name}</strong></div>
                        <div>{new Date(h.changedAt).toLocaleString('en-PK')}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
