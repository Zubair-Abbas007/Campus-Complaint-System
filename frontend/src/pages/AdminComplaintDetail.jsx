import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

function priorityBadge(p) {
  const map = { Low: 'badge-low', Medium: 'badge-medium', High: 'badge-high' };
  return <span className={`badge ${map[p] || ''}`}>{p}</span>;
}

function statusBadge(s) {
  const map = {
    'Pending':     'badge-pending',
    'In Progress': 'badge-inprogress',
    'Resolved':    'badge-resolved',
  };
  return <span className={`badge ${map[s] || ''}`}>{s}</span>;
}

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Resolved'];

export default function AdminComplaintDetail() {
  const { id } = useParams();
  const [data,     setData]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [status,   setStatus]   = useState('');
  const [remarks,  setRemarks]  = useState('');
  const [saving,   setSaving]   = useState(false);
  const [saveMsg,  setSaveMsg]  = useState('');
  const [saveErr,  setSaveErr]  = useState('');

  const loadDetail = () =>
    api.get(`/admin/complaints/${id}`)
      .then(({ data }) => {
        setData(data);
        setStatus(data.complaint.status);
        setRemarks(data.complaint.remarks || '');
      })
      .catch(() => setError('Could not load complaint.'))
      .finally(() => setLoading(false));

  useEffect(() => { loadDetail(); }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveMsg('');
    setSaveErr('');
    setSaving(true);
    try {
      await api.patch(`/admin/complaints/${id}`, { status, remarks });
      setSaveMsg('Changes saved successfully.');
      loadDetail();
    } catch (err) {
      setSaveErr(err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <><Navbar /><div className="loading">Loading…</div></>;
  if (error)   return <><Navbar /><div className="page"><div className="form-error">{error}</div></div></>;

  const { complaint, history } = data;

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <div>
            <Link to="/admin" style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              &larr; Back to Dashboard
            </Link>
            <h1 className="page-title" style={{ marginTop: '0.4rem' }}>{complaint.title}</h1>
            <p className="page-subtitle">
              Submitted by <strong>{complaint.student?.name}</strong> ({complaint.student?.email})
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {priorityBadge(complaint.priority)}
            {statusBadge(complaint.status)}
          </div>
        </div>

        <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>

          {/* Left column: Details + Admin Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

            {/* Complaint info */}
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
                <div className="detail-row">
                  <span className="dr-label">Last updated</span>
                  <span>{new Date(complaint.updatedAt).toLocaleString()}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>Description</h3>
                <p style={{ fontSize: '0.95rem', lineHeight: 1.7 }}>{complaint.description}</p>
              </div>
            </div>

            {/* Admin actions */}
            <div className="card">
              <div className="detail-section" style={{ marginBottom: '1rem' }}>
                <h3>Update Complaint</h3>
              </div>

              {saveMsg && <div className="form-success">{saveMsg}</div>}
              {saveErr && <div className="form-error">{saveErr}</div>}

              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label htmlFor="status">Status</label>
                  <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="remarks">Admin Remarks</label>
                  <textarea
                    id="remarks"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Add a remark visible to the student…"
                    rows={4}
                  />
                </div>

                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={saving}
                >
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>

          {/* Right column: History */}
          <div className="card" style={{ alignSelf: 'start' }}>
            <div className="detail-section" style={{ marginBottom: '1rem' }}>
              <h3>Status History</h3>
            </div>
            {history.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No history yet.</p>
            ) : (
              <ul className="timeline">
                {history.map((h) => (
                  <li className="timeline-item" key={h._id}>
                    <div className="tl-status">{h.status}</div>
                    <div className="tl-meta">
                      {h.note && <span>{h.note}</span>}
                      <br />
                      <span>by {h.changedBy?.name} &middot; {new Date(h.changedAt).toLocaleString()}</span>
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
