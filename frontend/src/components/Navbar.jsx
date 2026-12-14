import { Link, useLocation, useNavigate } from 'react-router-dom';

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

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <nav className="navbar">
      {/* Brand */}
      <Link to={isAdmin ? '/admin' : '/student'} className="navbar-brand">
        <div className="navbar-brand-icon">🏛️</div>
        <div className="navbar-brand-name">
          Campus Complaints
          <span>Management System</span>
        </div>
      </Link>

      {/* Center nav links */}
      <div className="navbar-center">
        {isAdmin ? (
          <Link
            to="/admin"
            className={`nav-link ${isActive('/admin') ? 'active' : ''}`}
          >
            📊 Dashboard
          </Link>
        ) : (
          <>
            <Link
              to="/student"
              className={`nav-link ${location.pathname === '/student' ? 'active' : ''}`}
            >
              📋 My Complaints
            </Link>
            <Link
              to="/student/submit"
              className={`nav-link ${isActive('/student/submit') ? 'active' : ''}`}
            >
              ✏️ New Complaint
            </Link>
          </>
        )}
      </div>

      {/* Right: user + logout */}
      <div className="navbar-right">
        <div className="nav-user-pill">
          <div className="nav-avatar">{initials}</div>
          <span className="nav-username">{user?.name}</span>
        </div>
        <button className="btn-logout" onClick={logout}>
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Logout
        </button>
      </div>
    </nav>
  );
}
