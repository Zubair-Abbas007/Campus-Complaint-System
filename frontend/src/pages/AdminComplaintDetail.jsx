import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { CategoryChip } from '../components/CategoryIcon';
import api from '../api/axios';

function PriorityBadge({ p }) {
  const map = { Low: 'badge-low', Medium: 'badge-medium', High: 'badge-high' };
  const dot = { Low: '#10b981', Medium: '#f59e0b', High: '#ef4444' };
  return (
    <span className={`badge ${map[p] || ''}`}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: dot[p], display: 'inline-block' }} />
      {p}
    </span>
  );
}

function StatusBadge({ s }) {
  const map   = { 'Pending': 'badge-pending', 'In Progress': 'badge-inprogress', 'Resolved': 'badge-resolved' };
  const icons = { 'Pending': '🕐', 'In Progress': '⚙️', 'Resolved': '✅' };
  return <span className={`badge ${map[s] || ''}`}>{icons[s]} {s}</span>;
}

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
                  <span className="dr-label">📂 Category</span>
                  <CategoryChip name={complaint.category?.name} />
                </div>
                <div className="detail-row">
                  <span className="dr-label">📍 Location</span>
                  <span>{complaint.location || <em style={{ color: 'var(--text-muted)' }}>Not specified</em>}</span>
                </div>
                <div className="detail-row">
                  <span className="dr-label">🗓️ Submitted</span>
                  <span>{new Date(complaint.createdAt).toLocaleString('en-PK')}</span>
                </div>
                <div className="detail-row">
                  <span className="dr-label">🔄 Updated</span>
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
                <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg,rgba(99,102,241,0.15),rgba(59,130,246,0.15))', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>
                  🛡️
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
                        {{ 'Pending': '🕐', 'In Progress': '⚙️', 'Resolved': '✅' }[s]} {s}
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
                    : '💾 Save Changes'
                  }
                </button>
              </form>
            </div>
          </div>

          {/* ── Right column: Status History ──────────────── */}
          <div>
            <div className="card" style={{ position: 'sticky', top: 'calc(var(--navbar-h) + 1rem)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <div style={{ width: 32, height: 32, background: 'rgba(99,102,241,0.1)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>
                  🕐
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
