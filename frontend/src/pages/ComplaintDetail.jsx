import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

function priorityBadge(p) {
  const cls = { Low: 'badge-low', Medium: 'badge-medium', High: 'badge-high' };
  return <span className={`badge ${cls[p] || ''}`}>{p}</span>;
}

function statusBadge(s) {
  const cls = {
    'Pending':     'badge-pending',
    'In Progress': 'badge-inprogress',
    'Resolved':    'badge-resolved',
  };
  return <span className={`badge ${cls[s] || ''}`}>{s}</span>;
}

export default function ComplaintDetail() {
  const { id } = useParams();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    api.get(`/complaints/${id}`)
      .then(({ data }) => setData(data))
      .catch(() => setError('Could not load complaint.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <><Navbar /><div className="loading">Loading…</div></>;
  if (error)   return <><Navbar /><div className="page"><div className="form-error">{error}</div></div></>;

  const { complaint, history } = data;

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <div>
            <Link to="/student" style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              ← Back to My Complaints
            </Link>
            <h1 className="page-title" style={{ marginTop: '0.4rem' }}>{complaint.title}</h1>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {priorityBadge(complaint.priority)}
            {statusBadge(complaint.status)}
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: '1fr' }}>
          {/* Details */}
          <div className="card">
            <div className="detail-section">
              <h3>Complaint Details</h3>
              <div className="detail-row">
                <span className="dr-label">Category</span>
                <span>{complaint.category?.name}</span>
              </div>
              <div className="detail-row">
                <span className="dr-label">Location</span>
                <span>{complaint.location || '—'}</span>
              </div>
              <div className="detail-row">
                <span className="dr-label">Submitted</span>
                <span>{new Date(complaint.createdAt).toLocaleString()}</span>
              </div>
            </div>

            <div className="detail-section">
              <h3>Description</h3>
              <p style={{ fontSize: '0.95rem', lineHeight: 1.7 }}>{complaint.description}</p>
            </div>

            {complaint.remarks && (
              <div className="detail-section">
                <h3>Admin Remarks</h3>
                <div className="remarks-box">{complaint.remarks}</div>
              </div>
            )}
          </div>

          {/* Status History */}
          <div className="card">
            <div className="detail-section" style={{ marginBottom: 0 }}>
              <h3>Status History</h3>
            </div>
            {history.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.5rem' }}>No history available.</p>
            ) : (
              <ul className="timeline" style={{ marginTop: '1rem' }}>
                {history.map((h) => (
                  <li className="timeline-item" key={h._id}>
                    <div className="tl-status">{h.status}</div>
                    <div className="tl-meta">
                      {h.note && <span>{h.note} · </span>}
                      {new Date(h.changedAt).toLocaleString()}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
