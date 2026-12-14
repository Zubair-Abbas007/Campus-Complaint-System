import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { CategoryChip } from '../components/CategoryIcon';
import { StatusBadge, PriorityBadge } from '../components/Badges';
import api from '../api/axios';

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
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{marginRight:4,verticalAlign:'middle'}}><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    Priority
                  </span>
                  <PriorityBadge p={complaint.priority} />
                </div>
                <div className="detail-row">
                  <span className="dr-label">
                    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{marginRight:4,verticalAlign:'middle'}}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    Status
                  </span>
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
                <div style={{ width: 32, height: 32, background: 'rgba(99,102,241,0.1)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#818cf8" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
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
