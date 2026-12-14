import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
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
  const map = { 'Pending': 'badge-pending', 'In Progress': 'badge-inprogress', 'Resolved': 'badge-resolved' };
  const icons = { 'Pending': '🕐', 'In Progress': '⚙️', 'Resolved': '✅' };
  return <span className={`badge ${map[s] || ''}`}>{icons[s]} {s}</span>;
}

export default function StudentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    api.get('/complaints')
      .then(({ data }) => setComplaints(data))
      .catch(() => setError('Failed to load complaints.'))
      .finally(() => setLoading(false));
  }, []);

  const counts = {
    total:      complaints.length,
    pending:    complaints.filter(c => c.status === 'Pending').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    resolved:   complaints.filter(c => c.status === 'Resolved').length,
  };

  return (
    <>
      <Navbar />
      <div className="page">

        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">My Complaints</h1>
            <p className="page-subtitle">
              Welcome back, <strong>{user.name}</strong> — here's your complaint overview
            </p>
          </div>
          <Link to="/student/submit" className="btn btn-primary">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Complaint
          </Link>
        </div>

        {/* Stats */}
        {!loading && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-value">{counts.total}</div>
              <div className="stat-label">Total Submitted</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🕐</div>
              <div className="stat-value">{counts.pending}</div>
              <div className="stat-label">Pending</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⚙️</div>
              <div className="stat-value">{counts.inProgress}</div>
              <div className="stat-label">In Progress</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-value">{counts.resolved}</div>
              <div className="stat-label">Resolved</div>
            </div>
          </div>
        )}

        {/* Table section */}
        <div className="section-header">
          <h2>Complaint History</h2>
          <div className="section-divider" />
          {!loading && (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              {complaints.length} record{complaints.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {loading && (
          <div className="loading-wrap">
            <div className="spinner" />
            <p>Loading your complaints…</p>
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
            {error}
          </div>
        )}

        {!loading && !error && complaints.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No complaints yet</h3>
            <p>You haven't submitted any complaints. Use the button above to report a maintenance issue.</p>
            <Link to="/student/submit" className="btn btn-primary">
              Submit Your First Complaint
            </Link>
          </div>
        )}

        {!loading && complaints.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c, i) => (
                  <tr key={c._id} style={{ animationDelay: `${i * 0.04}s` }}>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>
                      {String(i + 1).padStart(2, '0')}
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, color: 'var(--text)' }}>{c.title}</span>
                      {c.location && (
                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                          📍 {c.location}
                        </span>
                      )}
                    </td>
                    <td>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.2rem 0.6rem',
                        background: 'rgba(99,102,241,0.08)',
                        color: 'var(--indigo-700)',
                        borderRadius: 6,
                        fontSize: '0.78rem',
                        fontWeight: 600,
                      }}>
                        {c.category?.name}
                      </span>
                    </td>
                    <td><PriorityBadge p={c.priority} /></td>
                    <td><StatusBadge s={c.status} /></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                      {new Date(c.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td>
                      <Link to={`/student/complaints/${c._id}`} className="btn btn-secondary btn-sm">
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
