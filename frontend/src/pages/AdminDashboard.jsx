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

const STATUS_OPTIONS = ['', 'Pending', 'In Progress', 'Resolved'];

export default function AdminDashboard() {
  const [complaints,  setComplaints]  = useState([]);
  const [categories,  setCategories]  = useState([]);
  const [summary,     setSummary]     = useState(null);
  const [filterStatus,   setFilterStatus]   = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const fetchComplaints = (status, category) => {
    const params = {};
    if (status)   params.status   = status;
    if (category) params.category = category;
    api.get('/admin/complaints', { params })
      .then(({ data }) => setComplaints(data))
      .catch(() => setError('Failed to load complaints.'));
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/admin/categories'),
      api.get('/admin/summary'),
    ])
      .then(([catRes, sumRes]) => {
        setCategories(catRes.data);
        setSummary(sumRes.data);
      })
      .catch(() => setError('Failed to load data.'))
      .finally(() => setLoading(false));

    fetchComplaints('', '');
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchComplaints(filterStatus, filterCategory);
  };

  const handleReset = () => {
    setFilterStatus('');
    setFilterCategory('');
    fetchComplaints('', '');
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="page-subtitle">Manage all campus complaints</p>
          </div>
        </div>

        {/* Summary cards */}
        {summary && (
          <>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              Summary by Status
            </h2>
            <div className="summary-grid" style={{ marginBottom: '1.5rem' }}>
              {summary.byStatus.map((s) => (
                <div className="summary-card" key={s._id}>
                  <div className="sc-label">{s._id}</div>
                  <div className="sc-value">{s.count}</div>
                </div>
              ))}
              {summary.byStatus.length === 0 && (
                <div className="summary-card">
                  <div className="sc-label">Total</div>
                  <div className="sc-value">0</div>
                </div>
              )}
            </div>

            <h2 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
              Summary by Category
            </h2>
            <div className="summary-grid" style={{ marginBottom: '2rem' }}>
              {summary.byCategory.map((c) => (
                <div className="summary-card" key={c._id}>
                  <div className="sc-label">{c._id}</div>
                  <div className="sc-value">{c.count}</div>
                </div>
              ))}
              {summary.byCategory.length === 0 && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No complaints yet.</p>
              )}
            </div>
          </>
        )}

        {/* Filters */}
        <form onSubmit={handleFilter} className="filters">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s || 'All Statuses'}</option>
            ))}
          </select>

          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>

          <button type="submit" className="btn btn-primary" style={{ width: 'auto' }}>Filter</button>
          <button type="button" className="btn btn-secondary" style={{ width: 'auto' }} onClick={handleReset}>Reset</button>
        </form>

        {loading && <div className="loading">Loading…</div>}
        {error   && <div className="form-error">{error}</div>}

        {!loading && complaints.length === 0 && (
          <div className="empty-state">
            <p>No complaints match the selected filters.</p>
          </div>
        )}

        {!loading && complaints.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Student</th>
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
                    <td style={{ fontWeight: 500, maxWidth: 220 }}>
                      <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.title}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>
                      {c.student?.name}<br />
                      <span style={{ color: 'var(--text-muted)' }}>{c.student?.email}</span>
                    </td>
                    <td>{c.category?.name}</td>
                    <td>{priorityBadge(c.priority)}</td>
                    <td>{statusBadge(c.status)}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <Link to={`/admin/complaints/${c._id}`} className="btn btn-secondary btn-sm">
                        Manage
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
