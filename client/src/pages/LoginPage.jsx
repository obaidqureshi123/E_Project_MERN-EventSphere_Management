import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const routeByRole = (role) => {
    if (role === 'admin') navigate('/admin');
    else if (role === 'exhibitor') navigate('/exhibitor');
    else navigate('/attendee');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      routeByRole(loggedUser.role);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  return (
    <div className="container page-section" style={{ maxWidth: 520 }}>
      <div className="panel">
        <div className="panel-header">
          <div>
            <span className="eyebrow">Portal Access</span>
            <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Sign In to EventSphere</h1>
          </div>
        </div>
        <div className="panel-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-pass">Password</label>
              <input
                id="login-pass"
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem' }}>
              <Link to="/forgot-password">Forgot password?</Link>
              <Link to="/register">Create a new account</Link>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="panel-muted" style={{ marginTop: 22 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8 }}>
              Quick Fill Seeded Demo Accounts (Password: Password123!)
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('admin@eventsphere.com')}>
                Admin
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('exhibitor1@eventsphere.com')}>
                Exhibitor 1
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('exhibitor2@eventsphere.com')}>
                Exhibitor 2
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('attendee1@eventsphere.com')}>
                Attendee 1
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
