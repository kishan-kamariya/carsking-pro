import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Car,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Showroom', end: true },
  { to: '/buy-cars', label: 'Buy Cars' },
  { to: '/sell-car', label: 'Sell / Scrap' },
  { to: '/services', label: 'Services' },
  { to: '/store', label: 'Accessories' },
  { to: '/calculator', label: 'EMI & Valuation' },
];

export default function Navbar() {
  const { theme, toggleTheme, cartCount, setCartOpen, showToast } = useApp();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully', 'info');
    navigate('/');
    setMobileOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark">
            <Car size={20} strokeWidth={2.4} />
          </span>
          <span className="brand-text">
            Cars<span>King</span>
            <small className="brand-sub">PRO ECOSYSTEM</small>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            className="btn btn-secondary btn-icon"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            className="btn btn-secondary btn-icon icon-badge-wrap"
            onClick={() => setCartOpen(true)}
            title="Open Accessories Cart"
            aria-label="Shopping cart"
          >
            <ShoppingBag size={17} />
            {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
          </button>

          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="btn btn-secondary btn-sm" style={{ gap: 7 }}>
                <LayoutDashboard size={15} />
                <span style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.first_name || user?.username}
                </span>
              </Link>
              <button
                className="btn btn-ghost btn-icon"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              <User size={15} />
              Sign In
            </Link>
          )}

          <button
            className="btn btn-secondary btn-icon mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          style={{
            position: 'absolute',
            top: 76,
            left: 0,
            right: 0,
            background: 'var(--surface)',
            borderBottom: '1px solid var(--border-strong)',
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              onClick={() => setMobileOpen(false)}
              style={{ padding: '12px 14px' }}
            >
              {item.label}
            </NavLink>
          ))}
          {isAuthenticated ? (
            <button
              className="btn btn-outline btn-sm"
              style={{ marginTop: 8, justifyContent: 'flex-start' }}
              onClick={handleLogout}
            >
              <LogOut size={15} /> Sign Out ({user?.username})
            </button>
          ) : (
            <Link
              to="/login"
              className="btn btn-primary btn-sm"
              style={{ marginTop: 8 }}
              onClick={() => setMobileOpen(false)}
            >
              <User size={15} /> Sign In / Register
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
