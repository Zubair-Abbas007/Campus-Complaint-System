import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate  = useNavigate();
  const user      = JSON.parse(localStorage.getItem('user') || 'null');
  const isAdmin   = user?.role === 'admin';

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <span className="navbar-brand">📋 Campus Complaint System</span>

      <div className="navbar-links">
        {isAdmin ? (
          <>
            <Link to="/admin">Dashboard</Link>
          </>
        ) : (
          <>
            <Link to="/student">My Complaints</Link>
            <Link to="/student/submit">Submit</Link>
          </>
        )}

        <span className="navbar-user">{user?.name}</span>
        <button className="btn-logout" onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}
