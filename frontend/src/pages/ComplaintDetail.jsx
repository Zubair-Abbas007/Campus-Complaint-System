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

export default function ComplaintDetail() {
  const { id } = useParams();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    api.get(`/complaints/${id}`)
      .then(({ data }) => setData(data))
      .catch(() => setError('Could not load this complaint.'))
      .finally(() => setLoading(false));
  }, [id]);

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
        <Link to="/student" className="btn btn-secondary">← Back</Link>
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
          <Link to="/student">My Complaints</Link>
          <span className="breadcrumb-sep">›</span>
          <span>Detail</span>
        </div>

        {/* Header */}
        <div className="page-header">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 className="page-title" style={{ wordBreak: 'break-word' }}>{complaint.title}</h1>
            <p className="page-subtitle">
              Submitted on {new Date(complaint.createdAt).toLocaleDateString('en-PK', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexShrink: 0 }}>
            <PriorityBadge p={complaint.priority} />
            <StatusBadge   s={complaint.status} />
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)' }}>

          {/* Left */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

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
                  <span className="dr-label">🚨 Priority</span>
                  <PriorityBadge p={complaint.priority} />
                </div>
                <div className="detail-row">
                  <span className="dr-label">📌 Status</span>
                  <StatusBadge s={complaint.status} />
                </div>
              </div>

              <div className="detail-section">
                <h3>Description</h3>
                <p style={{ fontSize: '0.925rem', lineHeight: 1.75, color: 'var(--text)' }}>
                  {complaint.description}
                </p>
              </div>

              {complaint.remarks ? (
                <div className="detail-section" style={{ marginBottom: 0 }}>
                  <h3>Admin Remarks</h3>
                  <div className="remarks-box">{complaint.remarks}</div>
                </div>
              ) : (
                <div style={{ padding: '0.75rem', background: 'var(--surface-3)', borderRadius: 'var(--radius)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  💬 No remarks from admin yet.
                </div>
              )}
            </div>
          </div>

          {/* Right: Status History */}
          <div>
            <div className="card" style={{ position: 'sticky', top: 'calc(var(--navbar-h) + 1rem)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <div style={{ width: 32, height: 32, background: 'rgba(99,102,241,0.1)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>
                  🕐
                </div>
                <h3 style={{ font: 'inherit', fontSize: '1rem', fontWeight: 700, color: 'var(--text)' }}>
                  Status History
                </h3>
                <span style={{ marginLeft: 'auto', background: 'rgba(99,102,241,0.1)', color: 'var(--indigo-700)', borderRadius: 999, padding: '0.1rem 0.55rem', fontSize: '0.72rem', fontWeight: 700 }}>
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
