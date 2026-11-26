import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

export default function Header({ cartCount, user, onLogout, openAuthModal }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="main-header">
      <div className="container header-container">
        <Link to="/" className="logo" onClick={() => setMobileMenuOpen(false)}>
          PAPIMARKET
        </Link>
        
        <button 
          className="mobile-menu-btn" 
          aria-label="Abrir Menú" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <i className="fa-solid fa-bars"></i>
        </button>

        <nav className={`main-nav ${mobileMenuOpen ? 'mobile-nav-open' : ''}`}>
          <ul className="nav-list">
            <li>
              <NavLink 
                to="/catalogo" 
                className={({ isActive }) => (isActive ? 'active-nav-link' : '')}
                onClick={() => setMobileMenuOpen(false)}
              >
                Productos
              </NavLink>
            </li>
            <li>
              <NavLink 
                to="/historia" 
                className={({ isActive }) => (isActive ? 'active-nav-link' : '')}
                onClick={() => setMobileMenuOpen(false)}
              >
                Nuestra historia
              </NavLink>
            </li>
            {user && (
              <li>
                <NavLink 
                  to="/mis-pedidos" 
                  className={({ isActive }) => (isActive ? 'active-nav-link' : '')}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <i className="fa-solid fa-clock-rotate-left"></i> Mis Pedidos
                </NavLink>
              </li>
            )}
            {user?.role === 'admin' && (
              <li className="admin-only">
                <NavLink 
                  to="/admin" 
                  className="admin-badge-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <i className="fa-solid fa-shield-halved"></i> Panel Vendedor
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        <div className="header-actions">
          <div className="user-session-info">
            {user ? (
              <>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, marginRight: '8px' }}>
                  <i className="fa-solid fa-user"></i> {user.name}
                </span>
                <button className="btn-outline-sm" onClick={onLogout}>Salir</button>
              </>
            ) : (
              <button className="btn-outline-sm" onClick={openAuthModal}>Ingresar</button>
            )}
          </div>
          <button className="btn btn-cart" onClick={() => navigate('/carrito')}>
            <i className="fa-solid fa-cart-shopping"></i> Carrito <span className="cart-badge">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
