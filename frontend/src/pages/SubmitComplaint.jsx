import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';

const PRIORITIES = ['Low', 'Medium', 'High'];

export default function SubmitComplaint() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    categoryId: '',
    title: '',
    description: '',
    location: '',
    priority: '',
  });
  const [errors,   setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [success,  setSuccess]  = useState('');
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    // Fetch categories from admin categories endpoint
    api.get('/complaints')
      .then(() => {}) // just to warm up auth
      .catch(() => {});

    // Use the seed categories via admin route if student can't access it;
    // so we expose a public categories endpoint from complaints route
    api.get('/auth/categories')
      .then(({ data }) => setCategories(data))
      .catch(() => {
        // fallback: hardcoded if endpoint not available
        setCategories([
          { _id: 'Classroom',   name: 'Classroom'   },
          { _id: 'Laboratory',  name: 'Laboratory'  },
          { _id: 'Furniture',   name: 'Furniture'   },
          { _id: 'Electricity', name: 'Electricity' },
          { _id: 'Internet',    name: 'Internet'    },
        ]);
      });
  }, []);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.categoryId) errs.categoryId = 'Please select a category.';
    if (!form.title.trim()) errs.title = 'Title is required.';
    if (!form.description.trim()) errs.description = 'Description is required.';
    if (!form.priority) errs.priority = 'Please select a priority.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccess('');
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      await api.post('/complaints', form);
      setSuccess('Complaint submitted successfully!');
      setForm({ categoryId: '', title: '', description: '', location: '', priority: '' });
      setTimeout(() => navigate('/student'), 1500);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Submission failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="page-header">
          <div>
            <h1 className="page-title">Submit Complaint</h1>
            <p className="page-subtitle">Describe your maintenance issue in detail</p>
          </div>
        </div>

        <div className="card" style={{ maxWidth: 640 }}>
          {apiError && <div className="form-error">{apiError}</div>}
          {success  && <div className="form-success">{success}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="categoryId">Category *</label>
              <select
                id="categoryId"
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
              >
                <option value="">— Select category —</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
              {errors.categoryId && <span className="field-error">{errors.categoryId}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Brief title of the issue"
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the issue in detail…"
                rows={4}
              />
              {errors.description && <span className="field-error">{errors.description}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="location">Location</label>
              <input
                id="location"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Building A, Room 204"
              />
            </div>

            <div className="form-group">
              <label htmlFor="priority">Priority *</label>
              <select
                id="priority"
                name="priority"
                value={form.priority}
                onChange={handleChange}
              >
                <option value="">— Select priority —</option>
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              {errors.priority && <span className="field-error">{errors.priority}</span>}
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => navigate('/student')}
              >
                Cancel
              </button>
              <button className="btn btn-primary" style={{ flex: 2 }} type="submit" disabled={loading}>
                {loading ? 'Submitting…' : 'Submit Complaint'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
