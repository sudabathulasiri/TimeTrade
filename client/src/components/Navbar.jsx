/**
 * Navbar Component
 * Shows the Time Credit balance prominently – it's the app's core currency.
 */

import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const updateUnread = () => {
      const count = parseInt(localStorage.getItem('chat:unreadCount') || '0', 10);
      setUnread(Number.isNaN(count) ? 0 : count);
    };

    updateUnread();
    window.addEventListener('storage', updateUnread);
    window.addEventListener('focus', updateUnread);
    return () => {
      window.removeEventListener('storage', updateUnread);
      window.removeEventListener('focus', updateUnread);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="brand cursor-target">
          <span className="brand-icon">⏱</span>
          <span className="brand-name">TimeTrade</span>
        </Link>

        {/* Desktop nav */}
        {user && (
          <div className="nav-links">
            <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active cursor-target' : 'nav-link cursor-target'}>
              Dashboard
            </NavLink>
            <NavLink to="/post-service" className={({ isActive }) => isActive ? 'nav-link active cursor-target' : 'nav-link cursor-target'}>
              + Offer Skill
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-link active cursor-target' : 'nav-link cursor-target'}>
              Profile
            </NavLink>
            <NavLink to="/chat" className={({ isActive }) => isActive ? 'nav-link active cursor-target' : 'nav-link cursor-target'}>
              Messages{unread > 0 ? ` (${unread})` : ''}
            </NavLink>
          </div>
        )}

        <div className="nav-right">
          {user ? (
            <>
              {/* Time Credit balance badge */}
              <div
                className="balance-badge cursor-target"
                title="Your Time Credits"
                style={{ transition: 'transform .2s ease, box-shadow .2s ease' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(196, 92, 26, 0.18)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '';
                }}
              >
                <span className="balance-icon">⏱</span>
                <span className="balance-amount">{user.timeBalance}</span>
                <span className="balance-label">credits</span>
              </div>

              <button className="btn-ghost cursor-target" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="btn-ghost cursor-target">Login</Link>
              <Link to="/register" className="btn-primary cursor-target">Join Free</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button className="hamburger cursor-target" onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && user && (
        <div className="mobile-menu">
          <NavLink to="/dashboard" className="cursor-target" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
          <NavLink to="/post-service" className="cursor-target" onClick={() => setMenuOpen(false)}>+ Offer Skill</NavLink>
          <NavLink to="/profile" className="cursor-target" onClick={() => setMenuOpen(false)}>Profile</NavLink>
          <NavLink to="/chat" className="cursor-target" onClick={() => setMenuOpen(false)}>Messages</NavLink>
          <div className="mobile-balance">
            ⏱ {user.timeBalance} credits
          </div>
          <button className="cursor-target" onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
}