import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import CategoryIcon, { CategoryChip } from '../components/CategoryIcon';
import { StatusBadge, PriorityBadge } from '../components/Badges';
import {
  IconTotal, IconPending, IconInProgress, IconResolved,
  IconManage,
  STATUS_COLOR, CATEGORY_COLOR, CATEGORY_BG, CATEGORY_ICON,
} from '../components/Icons';
import api from '../api/axios';

const STATUS_OPTIONS = ['', 'Pending', 'In Progress', 'Resolved'];

const statusCards = [
  { key: 'Pending',     Icon: IconPending,    color: STATUS_COLOR['Pending'],     bg: 'rgba(100,116,139,0.12)' },
  { key: 'In Progress', Icon: IconInProgress, color: STATUS_COLOR['In Progress'], bg: 'rgba(99,102,241,0.12)'  },
  { key: 'Resolved',    Icon: IconResolved,   color: STATUS_COLOR['Resolved'],    bg: 'rgba(16,185,129,0.12)'  },
];

const PinIcon = () => (
  <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round" style={{ display:'inline', marginRight:2 }}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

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
    Promise.all([api.get('/admin/categories'), api.get('/admin/summary')])
      .then(([catRes, sumRes]) => { setCategories(catRes.data); setSummary(sumRes.data); })
      .catch(() => setError('Failed to load dashboard data.'))
      .finally(() => setLoading(false));
    fetchComplaints('', '');
  }, []);

  const handleFilter = (e) => { e.preventDefault(); fetchComplaints(filterStatus, filterCategory); };
  const handleReset  = () => { setFilterStatus(''); setFilterCategory(''); fetchComplaints('', ''); };

  const totalComplaints = summary?.byStatus.reduce((a, s) => a + s.count, 0) || 0;

  return (
    <>
      <Navbar />
      <div className="page">

        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="page-subtitle">Monitor and manage all campus maintenance complaints</p>
          </div>
          {!loading && (
            <div style={{
              padding: '0.5rem 1.1rem',
              background: 'rgba(99,102,241,0.08)',
              border: '1px solid rgba(99,102,241,0.2)',
              borderRadius: 'var(--radius-lg)',
              fontSize: '0.85rem', color: '#6d28d9', fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <IconTotal size={16} color="#6d28d9" />
              {totalComplaints} Total Complaints
            </div>
          )}
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>{error}</div>}

        {loading && <div className="loading-wrap"><div className="spinner" /><p>Loading dashboard…</p></div>}

        {!loading && summary && (
          <>
            {/* ── By Status ───────────────────────────── */}
            <div className="section-header">
              <h2>By Status</h2><div className="section-divider" />
            </div>
            <div className="stats-grid" style={{ marginBottom: '2rem' }}>
              {/* Total */}
              <div className="stat-card">
                <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.12)' }}>
                  <IconTotal size={22} color="#818cf8" />
                </div>
                <div className="stat-value">{totalComplaints}</div>
                <div className="stat-label">All Complaints</div>
              </div>

              {statusCards.map(({ key, Icon, color, bg }) => {
                const found = summary.byStatus.find(s => s._id === key);
                const count = found ? found.count : 0;
                return (
                  <div className="stat-card" key={key} style={{ cursor: 'pointer' }}
                    onClick={() => { setFilterStatus(key); fetchComplaints(key, filterCategory); }}
                    title={`Filter by ${key}`}>
                    <div className="stat-icon" style={{ background: bg }}>
                      <Icon size={22} color={color} />
                    </div>
                    <div className="stat-value" style={{ color }}>{count}</div>
                    <div className="stat-label">{key}</div>
                  </div>
                );
              })}
            </div>

            {/* ── By Category ─────────────────────────── */}
            <div className="section-header">
              <h2>By Category</h2><div className="section-divider" />
            </div>
            <div className="stats-grid" style={{ marginBottom: '2.5rem' }}>
              {summary.byCategory.length === 0 && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No data yet.</p>
              )}
              {summary.byCategory.map((c) => {
                const CatIcon = CATEGORY_ICON[c._id];
                const color   = CATEGORY_COLOR[c._id] || '#94a3b8';
                const bg      = CATEGORY_BG[c._id]    || 'rgba(100,116,139,0.1)';
                return (
                  <div className="stat-card" key={c._id} style={{ cursor: 'pointer' }}
                    onClick={() => {
                      const cat = categories.find(x => x.name === c._id);
                      if (cat) { setFilterCategory(cat._id); fetchComplaints(filterStatus, cat._id); }
                    }}
                    title={`Filter by ${c._id}`}>
                    <div className="stat-icon" style={{ background: bg }}>
                      {CatIcon ? <CatIcon size={22} color={color} /> : null}
                    </div>
                    <div className="stat-value" style={{ color }}>{c.count}</div>
                    <div className="stat-label">{c._id}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ── Filters ─────────────────────────────────── */}
        <form onSubmit={handleFilter}>
          <div className="filters-bar">
            <label>Filters:</label>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
            </select>
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <button type="submit" className="btn btn-primary btn-sm">
              <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z"/>
              </svg>
              Apply
            </button>
            {(filterStatus || filterCategory) && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleReset}>✕ Clear</button>
            )}
          </div>
        </form>

        {/* ── Table ──────────────────────────────────── */}
        <div className="section-header">
          <h2>All Complaints</h2><div className="section-divider" />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            {complaints.length} record{complaints.length !== 1 ? 's' : ''}
          </span>
        </div>

        {tableLoading && <div className="loading-wrap" style={{ padding: '2.5rem' }}><div className="spinner" /></div>}

        {!tableLoading && complaints.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon"><IconTotal size={32} color="#818cf8" /></div>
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
                  <th>#</th><th>Title</th><th>Student</th><th>Category</th>
                  <th>Priority</th><th>Status</th><th>Date</th><th></th>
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
                          <PinIcon />{c.location}
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{c.student?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.student?.email}</div>
                    </td>
                    <td><CategoryChip name={c.category?.name} /></td>
                    <td><PriorityBadge p={c.priority} /></td>
                    <td><StatusBadge s={c.status} /></td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                      {new Date(c.createdAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td>
                      <Link to={`/admin/complaints/${c._id}`} className="btn btn-primary btn-sm"
                        style={{ display:'inline-flex', alignItems:'center', gap:4 }}>
                        <IconManage size={12} color="#fff" /> Manage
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
