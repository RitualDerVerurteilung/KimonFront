import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar__inner container">
        <Link to="/games" className="navbar__brand">🎲 Кимон</Link>
        <nav className="navbar__links">
          <NavLink to="/games">Игры</NavLink>
          <NavLink to="/collections">Коллекции</NavLink>
        </nav>
        <div className="navbar__user">
          {loading ? null : user ? (
            <>
              <NavLink to="/profile" className="navbar__profile">{user.username}</NavLink>
              <button className="btn btn--ghost btn--sm" onClick={logout}>Выйти</button>
            </>
          ) : (
            <Link to="/auth" className="btn btn--primary btn--sm">Войти</Link>
          )}
        </div>
      </div>
    </header>
  );
}
