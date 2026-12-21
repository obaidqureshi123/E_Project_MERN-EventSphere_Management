import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { LogOut, Radio } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();

  const portalPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'exhibitor'
      ? '/exhibitor'
      : user?.role === 'attendee'
      ? '/attendee'
      : '/login';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="top-nav">
      <div className="container top-nav-inner">
        <Link to="/" className="brand-mark">
          <span className="brand-square">ES</span>
          <span>EventSphere</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Overview
          </NavLink>
          <NavLink to="/expos" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Expos & Floor Plans
          </NavLink>
          {user && (
            <NavLink to={portalPath} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              {user.role === 'admin'
                ? 'Admin Console'
                : user.role === 'exhibitor'
                ? 'Exhibitor Portal'
                : 'Attendee Hub'}
            </NavLink>
          )}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            className={`badge ${connected ? 'badge-teal' : 'badge-neutral'}`}
            title={connected ? 'Real-time Socket.io Connected' : 'Connecting real-time feed'}
          >
            <Radio size={12} /> {connected ? 'Live' : 'Offline'}
          </span>

          {user ? (
            <>
              <NotificationBell />
              <div style={{ textAlign: 'right', lineHeight: 1.2 }} className="hide-mobile">
                <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{user.name}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                  {user.role}
                </div>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                <LogOut size={14} /> Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
