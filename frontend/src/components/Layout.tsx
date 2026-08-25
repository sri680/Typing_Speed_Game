import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <header className="navbar">
        <Link to="/" className="brand">Type<span>Rush</span></Link>
        {user && (
          <nav className="nav-links">
            <NavLink to="/game">Game</NavLink>
            <NavLink to="/history">History</NavLink>
            <NavLink to="/leaderboard">Leaderboard</NavLink>
            <span className="user-pill">{user.username}</span>
            <button className="button button-ghost" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="footer">Built with React, Bun, GraphQL Yoga, Prisma & PostgreSQL</footer>
    </div>
  );
}
