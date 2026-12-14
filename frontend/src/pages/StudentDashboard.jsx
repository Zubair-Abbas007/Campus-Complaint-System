import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Complaints</h1>
            <p className="page-subtitle">Hello, {user.name}. Track your submissions below.</p>
          </div>
          <Link to="/student/submit" className="btn btn-primary" style={{ width: 'auto' }}>
            + New Complaint
          </Link>
        </div>

        {loading && <div className="loading">Loading…</div>}
        {error   && <div className="form-error">{error}</div>}

        {!loading && !error && complaints.length === 0 && (
          <div className="empty-state">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p>You haven't submitted any complaints yet.</p>
            <Link to="/student/submit" className="btn btn-primary" style={{ width: 'auto', display: 'inline-flex' }}>
              Submit your first complaint
            </Link>
          </div>
        )}

        {!loading && complaints.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 500 }}>{c.title}</td>
                    <td>{c.category?.name}</td>
                    <td>{priorityBadge(c.priority)}</td>
                    <td>{statusBadge(c.status)}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <Link to={`/student/complaints/${c._id}`} className="btn btn-secondary btn-sm">
                        View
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
