import { Link, useLocation, useNavigate } from 'react-router-dom';

/* Inline SVG icons — no emoji */
const BrandIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" fill="none">
    <rect x="6" y="22" width="36" height="22" rx="2" fill="white" fillOpacity="0.95"/>
    <polygon points="4,24 24,8 44,24" fill="white"/>
    <rect x="14" y="28" width="8" height="8" rx="1" fill="#7c3aed"/>
    <rect x="26" y="28" width="8" height="8" rx="1" fill="#7c3aed"/>
    <rect x="19" y="34" width="10" height="10" rx="1" fill="#5b21b6"/>
    <line x1="24" y1="8" x2="24" y2="3" stroke="white" strokeWidth="2.5"/>
    <rect x="24" y="3" width="7" height="4" rx="1" fill="#fbbf24"/>
  </svg>
);

const DashboardIcon = () => (
  <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
);

const ListIcon = () => (
  <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/>
    <line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
);

const PlusIcon = () => (
  <svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
  </svg>
);

const LogoutIcon = () => (
  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user     = JSON.parse(localStorage.getItem('user') || 'null');
  const isAdmin  = user?.role === 'admin';

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav className="navbar">
      {/* Brand */}
      <Link to={isAdmin ? '/admin' : '/student'} className="navbar-brand">
        <div className="navbar-brand-icon">
          <BrandIcon />
        </div>
        <div className="navbar-brand-name">
          Campus Complaints
          <span>Management System</span>
        </div>
      </Link>

      {/* Center nav links */}
      <div className="navbar-center">
        {isAdmin ? (
          <Link to="/admin" className={`nav-link ${isActive('/admin') ? 'active' : ''}`}>
            <DashboardIcon /> Dashboard
          </Link>
        ) : (
          <>
            <Link to="/student" className={`nav-link ${location.pathname === '/student' ? 'active' : ''}`}>
              <ListIcon /> My Complaints
            </Link>
            <Link to="/student/submit" className={`nav-link ${isActive('/student/submit') ? 'active' : ''}`}>
              <PlusIcon /> New Complaint
            </Link>
          </>
        )}
      </div>

      {/* Right */}
      <div className="navbar-right">
        <div className="nav-user-pill">
          <div className="nav-avatar">{initials}</div>
          <span className="nav-username">{user?.name}</span>
        </div>
        <button className="btn-logout" onClick={logout}>
          <LogoutIcon /> Logout
        </button>
      </div>
    </nav>
  );
}
