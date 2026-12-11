import { useState } from 'react';
import { Outlet, useNavigate, NavLink } from 'react-router';
import { authService } from '../auth/AuthService.tsx';
import "./admin-layout.css";
import "../index.css";


export function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    setMenuOpen((isOpen) => !isOpen);
  };

  const logout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <div className="app">
      <aside className={`sidebar${menuOpen ? ' is-open' : ''}`}>
              <nav className="nav">
                  <NavLink className="nav-link" to="/dashboard" onClick={closeMenu}>
                    <span aria-hidden="true">◧</span><span className="nav-label">Tableau de bord</span>
                  </NavLink>
                  <NavLink className="nav-link" to="/products" onClick={closeMenu}>
                    <span aria-hidden="true">▦</span><span className="nav-label">Produits</span>
                  </NavLink>
                  <NavLink className="nav-link" to="/stock-movements" onClick={closeMenu}>
                    <span aria-hidden="true">↕</span><span className="nav-label">Mouvements de stock</span>
                  </NavLink>
                  <NavLink className="nav-link" to="/categories" onClick={closeMenu}>
                    <span aria-hidden="true">◫</span><span className="nav-label">Catégories</span>
                  </NavLink>
                  <NavLink className="nav-link" to="/warehouses" onClick={closeMenu}>
                    <span aria-hidden="true">⌂</span><span className="nav-label">Entrepôts</span>
                  </NavLink>
              </nav>
      </aside>

      <button
        className={`scrim${menuOpen ? ' is-open' : ''}`}
        type="button"
        aria-label="Fermer le menu"
        onClick={closeMenu}
      />

      <main className="main">
        <header className="topbar">
          <button
            className="menu-btn btn btn-ghost btn-icon"
            type="button"
            aria-label="Ouvrir le menu"
            onClick={toggleMenu}
          >
            ☰
          </button>

          <span className="topbar-title">Gestion d'inventaire</span>

          <button
            className="logout-btn btn btn-ghost btn-icon"
            type="button"
            aria-label="Déconnexion"
            title="Déconnexion"
            onClick={logout}
          >
            ×
          </button>
        </header>

        <Outlet />
      </main>
    </div>
  );
}
