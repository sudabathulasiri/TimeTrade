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
        <Link to="/" className="brand">
          <span className="brand-icon">⏱</span>
          <span className="brand-name">TimeTrade</span>
        </Link>

        {/* Desktop nav */}
        {user && (
          <div className="nav-links">
            <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Dashboard
            </NavLink>
            <NavLink to="/post-service" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              + Offer Skill
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Profile
            </NavLink>
            <NavLink to="/chat" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Messages{unread > 0 ? ` (${unread})` : ''}
            </NavLink>
          </div>
        )}

        <div className="nav-right">
          {user ? (
            <>
              {/* Time Credit balance badge */}
              <div className="balance-badge" title="Your Time Credits">
                <span className="balance-icon">⏱</span>
                <span className="balance-amount">{user.timeBalance}</span>
                <span className="balance-label">credits</span>
              </div>

              <button className="btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="btn-ghost">Login</Link>
              <Link to="/register" className="btn-primary">Join Free</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && user && (
        <div className="mobile-menu">
          <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
          <NavLink to="/post-service" onClick={() => setMenuOpen(false)}>+ Offer Skill</NavLink>
          <NavLink to="/profile" onClick={() => setMenuOpen(false)}>Profile</NavLink>
          <NavLink to="/chat" onClick={() => setMenuOpen(false)}>Messages</NavLink>
          <div className="mobile-balance">
            ⏱ {user.timeBalance} credits
          </div>
          <button onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
}
