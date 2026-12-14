import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import CategoryIcon, { CategoryChip } from '../components/CategoryIcon';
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

const STATUS_OPTIONS = ['', 'Pending', 'In Progress', 'Resolved'];

const statusAccent = {
  'Pending':     { icon: '🕐', color: '#64748b', bg: 'rgba(100,116,139,0.1)' },
  'In Progress': { icon: '⚙️', color: '#6366f1', bg: 'rgba(99,102,241,0.1)'  },
  'Resolved':    { icon: '✅', color: '#10b981', bg: 'rgba(16,185,129,0.1)'  },
};

export default function AdminDashboard() {
  const [complaints,     setComplaints]     = useState([]);
  const [categories,     setCategories]     = useState([]);
  const [summary,        setSummary]        = useState(null);
  const [filterStatus,   setFilterStatus]   = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [loading,        setLoading]        = useState(true);
  const [tableLoading,   setTableLoading]   = useState(false);
  const [error,          setError]          = useState('');

  const fetchComplaints = (status, category) => {
    const params = {};
    if (status)   params.status   = status;
    if (category) params.category = category;
    setTableLoading(true);
    return api.get('/admin/complaints', { params })
      .then(({ data }) => setComplaints(data))
      .catch(() => setError('Failed to load complaints.'))
      .finally(() => setTableLoading(false));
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
      .catch(() => setError('Failed to load dashboard data.'))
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

  const totalComplaints = summary?.byStatus.reduce((acc, s) => acc + s.count, 0) || 0;

  return (
    <>
      <Navbar />
      <div className="page">

        {/* Page header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="page-subtitle">Monitor and manage all campus maintenance complaints</p>
          </div>
          {!loading && (
            <div style={{
              padding: '0.5rem 1.1rem',
              background: 'linear-gradient(135deg,rgba(124,58,237,0.1),rgba(99,102,241,0.1))',
              border: '1px solid rgba(124,58,237,0.2)',
              borderRadius: 'var(--radius-lg)',
              fontSize: '0.85rem', color: '#6d28d9', fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
              </svg>
              {totalComplaints} Total Complaints
            </div>
          )}
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
            {error}
          </div>
        )}

        {loading && (
          <div className="loading-wrap">
            <div className="spinner" />
            <p>Loading dashboard…</p>
          </div>
        )}

        {!loading && summary && (
          <>
            {/* ── Status Summary ───────────────────────── */}
            <div className="section-header">
              <h2>By Status</h2>
              <div className="section-divider" />
            </div>
            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
              {/* Total */}
              <div className="stat-card">
                <div className="stat-icon">
                  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#6366f1">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                </div>
                <div className="stat-value">{totalComplaints}</div>
                <div className="stat-label">All Complaints</div>
              </div>

              {summary.byStatus.map((s) => {
                const accent = statusAccent[s._id] || {};
                return (
                  <div className="stat-card" key={s._id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => { setFilterStatus(s._id); fetchComplaints(s._id, filterCategory); }}
                    title={`Click to filter by ${s._id}`}
                  >
                    <div className="stat-icon" style={{ background: accent.bg }}>
                      {s._id === 'Pending' && (
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#64748b">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                      )}
                      {s._id === 'In Progress' && (
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#6366f1">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                        </svg>
                      )}
                      {s._id === 'Resolved' && (
                        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#10b981">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                      )}
                    </div>
                    <div className="stat-value" style={{ color: accent.color }}>{s.count}</div>
                    <div className="stat-label">{s._id}</div>
                  </div>
                );
              })}
            </div>

            {/* ── Category Summary ─────────────────────── */}
            <div className="section-header">
              <h2>By Category</h2>
              <div className="section-divider" />
            </div>
            <div className="stats-grid" style={{ marginBottom: '2.5rem' }}>
              {summary.byCategory.length === 0 && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No data yet.</p>
              )}
              {summary.byCategory.map((c) => (
                <div className="stat-card" key={c._id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    const cat = categories.find(x => x.name === c._id);
                    if (cat) { setFilterCategory(cat._id); fetchComplaints(filterStatus, cat._id); }
                  }}
                  title={`Click to filter by ${c._id}`}
                >
                  {/* SVG icon in coloured box */}
                  <CategoryIcon name={c._id} size={20} boxSize={40} style={{ marginBottom: '0.9rem' }} />
                  <div className="stat-value">{c.count}</div>
                  <div className="stat-label">{c._id}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── Filters ─────────────────────────────────── */}
        <form onSubmit={handleFilter}>
          <div className="filters-bar">
            <label>Filters:</label>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s || 'All Statuses'}</option>
              ))}
            </select>
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary btn-sm">
              <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
              </svg>
              Apply
            </button>
            {(filterStatus || filterCategory) && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>
                ✕ Clear
              </button>
            )}
          </div>
        </form>

        {/* ── Table ──────────────────────────────────── */}
        <div className="section-header">
          <h2>All Complaints</h2>
          <div className="section-divider" />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            {complaints.length} record{complaints.length !== 1 ? 's' : ''}
          </span>
        </div>

        {tableLoading && (
          <div className="loading-wrap" style={{ padding: '2.5rem' }}>
            <div className="spinner" />
          </div>
        )}

        {!tableLoading && complaints.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No complaints found</h3>
            <p>No complaints match the selected filters.</p>
            <button className="btn btn-secondary" onClick={handleReset}>Clear Filters</button>
          </div>
        )}

        {!tableLoading && complaints.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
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
                {complaints.map((c, i) => (
                  <tr key={c._id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 600 }}>
                      {String(i + 1).padStart(2, '0')}
                    </td>
                    <td style={{ maxWidth: 220 }}>
                      <span style={{ fontWeight: 600, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.title}
                      </span>
                      {c.location && (
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          📍 {c.location}
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{c.student?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.student?.email}</div>
                    </td>
                    <td>
                      <CategoryChip name={c.category?.name} />
                    </td>
                    <td><PriorityBadge p={c.priority} /></td>
                    <td><StatusBadge s={c.status} /></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                      {new Date(c.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td>
                      <Link to={`/admin/complaints/${c._id}`} className="btn btn-primary btn-sm">
                        Manage →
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
