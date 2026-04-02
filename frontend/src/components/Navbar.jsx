import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getUser, clearAuth, isAuthenticated } from '../utils/auth';

export default function Navbar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const user      = getUser();
  const authed    = isAuthenticated();

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={authed ? '/quizzes' : '/login'} className="brand-link">
          <span className="brand-icon">⬡</span>
          <span className="brand-name">Quizzy</span>
        </Link>
      </div>

      <div className="navbar-links">
        {authed ? (
          <>
            <Link to="/quizzes"     className={`nav-link ${isActive('/quizzes')     ? 'active' : ''}`}>Quizzes</Link>
            <Link to="/leaderboard" className={`nav-link ${isActive('/leaderboard') ? 'active' : ''}`}>Leaderboard</Link>
            <div className="nav-divider" />
            <span className="nav-user">👤 {user?.name || user?.email || 'User'}</span>
            <button onClick={handleLogout} className="btn-logout">Logout</button>
          </>
        ) : (
          <>
            <Link to="/login"    className={`nav-link ${isActive('/login')    ? 'active' : ''}`}>Login</Link>
            <Link to="/register" className="btn-register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
