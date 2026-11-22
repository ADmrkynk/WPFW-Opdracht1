import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Hoofdnavigatie">
        <NavLink to="/" className="logo">
          &lt;Arda Demirkaynak/&gt;
        </NavLink>

        <div className="nav-right">
          <div className="nav-links">
            <NavLink to="/" end>Over mij</NavLink>
            <NavLink to="/projects">Projecten</NavLink>
            <NavLink to="/blogposts">Blog</NavLink>
          </div>

          <div className="nav-auth">
            {loading ? (
              <span className="status-muted">Account controleren...</span>
            ) : user ? (
              <>
                <span className="user-badge">
                  {user.name} ({user.roles?.join(', ') || 'Geen rol'})
                </span>
                <button type="button" onClick={handleLogout} className="btn-secondary">
                  Uitloggen
                </button>
              </>
            ) : (
              <NavLink to="/login">Inloggen</NavLink>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
