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
  const map   = { 'Pending': 'badge-pending', 'In Progress': 'badge-inprogress', 'Resolved': 'badge-resolved' };
  const icons = { 'Pending': '🕐', 'In Progress': '⚙️', 'Resolved': '✅' };
  return <span className={`badge ${map[s] || ''}`}>{icons[s]} {s}</span>;
}

const STATUS_OPTIONS = ['', 'Pending', 'In Progress', 'Resolved'];

// Status card accent colours
const statusAccent = {
  'Pending':     { icon: '🕐', color: '#64748b', bg: 'rgba(100,116,139,0.1)' },
  'In Progress': { icon: '⚙️', color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
  'Resolved':    { icon: '✅', color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
};
const catIcons = { Classroom: '🏫', Laboratory: '🔬', Furniture: '🪑', Electricity: '⚡', Internet: '🌐' };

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
              padding: '0.5rem 1rem',
              background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(59,130,246,0.1))',
              border: '1px solid rgba(99,102,241,0.2)',
              borderRadius: 'var(--radius-lg)',
              fontSize: '0.85rem',
              color: 'var(--indigo-700)',
              fontWeight: 600,
            }}>
              📊 {totalComplaints} Total Complaints
            </div>
          )}
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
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
            {/* ── Status Summary ─────────────────────────────── */}
            <div className="section-header">
              <h2>By Status</h2>
              <div className="section-divider" />
            </div>
            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
              {/* Total card */}
              <div className="stat-card">
                <div className="stat-icon">📋</div>
                <div className="stat-value">{totalComplaints}</div>
                <div className="stat-label">All Complaints</div>
              </div>
              {summary.byStatus.map((s) => {
                const accent = statusAccent[s._id] || {};
                return (
                  <div className="stat-card" key={s._id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => { setFilterStatus(s._id); fetchComplaints(s._id, filterCategory); }}
                    title={`Filter by ${s._id}`}
                  >
                    <div className="stat-icon" style={{ background: accent.bg }}>
                      {accent.icon}
                    </div>
                    <div className="stat-value" style={{ color: accent.color }}>{s.count}</div>
                    <div className="stat-label">{s._id}</div>
                  </div>
                );
              })}
            </div>

            {/* ── Category Summary ───────────────────────────── */}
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
                  title={`Filter by ${c._id}`}
                >
                  <div className="stat-icon">{catIcons[c._id] || '📌'}</div>
                  <div className="stat-value">{c.count}</div>
                  <div className="stat-label">{c._id}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── Filters ─────────────────────────────────────────── */}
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
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
              </svg>
              Apply Filter
            </button>

            {(filterStatus || filterCategory) && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>
                ✕ Clear
              </button>
            )}

            {(filterStatus || filterCategory) && (
              <span style={{ fontSize: '0.78rem', color: 'var(--indigo-600)', fontWeight: 600 }}>
                Showing filtered results
              </span>
            )}
          </div>
        </form>

        {/* ── Complaints Table ─────────────────────────────────── */}
        <div className="section-header">
          <h2>All Complaints</h2>
          <div className="section-divider" />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            {complaints.length} record{complaints.length !== 1 ? 's' : ''}
          </span>
        </div>

        {tableLoading && (
          <div className="loading-wrap" style={{ padding: '2rem' }}>
            <div className="spinner" />
          </div>
        )}

        {!tableLoading && complaints.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No complaints found</h3>
            <p>No complaints match the selected filters. Try clearing the filter.</p>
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
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>📍 {c.location}</span>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{c.student?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.student?.email}</div>
                    </td>
                    <td>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        padding: '0.2rem 0.55rem',
                        background: 'rgba(99,102,241,0.08)', color: '#4338ca',
                        borderRadius: 6, fontSize: '0.78rem', fontWeight: 600,
                      }}>
                        {catIcons[c.category?.name] || '📌'} {c.category?.name}
                      </span>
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
