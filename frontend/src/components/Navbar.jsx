import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="navbar">
      <Link to="/" className="brand">🔧 Fix<span>Near</span></Link>
      <nav>
        <NavLink to="/">Find Services</NavLink>
        {user?.role === 'customer' && <NavLink to="/my-requests">My Requests</NavLink>}
        {user?.role === 'provider' && <NavLink to="/dashboard">Dashboard</NavLink>}
        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        {user ? (
          <>
            <span className="pill">{user.name} · {user.role}</span>
            <button className="btn small ghost" onClick={async () => { await logout(); nav('/'); }}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <Link to="/register" className="btn small">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}
