import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { CategoryChip } from '../components/CategoryIcon';
import { StatusBadge, PriorityBadge } from '../components/Badges';
import {
  IconTotal, IconPending, IconInProgress, IconResolved,
  STATUS_COLOR, PRIORITY_COLOR,
} from '../components/Icons';
import api from '../api/axios';

/* Location pin SVG */
const PinIcon = () => (
  <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round" style={{ display:'inline', marginRight:2 }}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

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

  /* stat card definitions */
  const statCards = [
    { label: 'Total Submitted', value: counts.total,      Icon: IconTotal,      color: '#818cf8', bg: 'rgba(99,102,241,0.12)'  },
    { label: 'Pending',         value: counts.pending,    Icon: IconPending,    color: STATUS_COLOR['Pending'],     bg: 'rgba(100,116,139,0.12)' },
    { label: 'In Progress',     value: counts.inProgress, Icon: IconInProgress, color: STATUS_COLOR['In Progress'], bg: 'rgba(99,102,241,0.12)'  },
    { label: 'Resolved',        value: counts.resolved,   Icon: IconResolved,   color: STATUS_COLOR['Resolved'],    bg: 'rgba(16,185,129,0.12)'  },
  ];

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
            <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            New Complaint
          </Link>
        </div>

        {/* Stat cards */}
        {!loading && (
          <div className="stats-grid">
            {statCards.map(({ label, value, Icon, color, bg }) => (
              <div className="stat-card" key={label}>
                <div className="stat-icon" style={{ background: bg }}>
                  <Icon size={22} color={color} />
                </div>
                <div className="stat-value" style={{ color }}>{value}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Table */}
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
            <div className="spinner" /><p>Loading your complaints…</p>
          </div>
        )}

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        {!loading && !error && complaints.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon"><IconTotal size={32} color="#818cf8" /></div>
            <h3>No complaints yet</h3>
            <p>Use the button above to report a maintenance issue.</p>
            <Link to="/student/submit" className="btn btn-primary">Submit Your First Complaint</Link>
          </div>
        )}

        {!loading && complaints.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Title</th><th>Category</th>
                  <th>Priority</th><th>Status</th><th>Submitted</th><th></th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c, i) => (
                  <tr key={c._id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 600 }}>
                      {String(i + 1).padStart(2, '0')}
                    </td>
                    <td>
                      <span style={{ fontWeight: 600 }}>{c.title}</span>
                      {c.location && (
                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          <PinIcon />{c.location}
                        </span>
                      )}
                    </td>
                    <td><CategoryChip name={c.category?.name} /></td>
                    <td><PriorityBadge p={c.priority} /></td>
                    <td><StatusBadge s={c.status} /></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                      {new Date(c.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td>
                      <Link to={`/student/complaints/${c._id}`} className="btn btn-secondary btn-sm">View →</Link>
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
