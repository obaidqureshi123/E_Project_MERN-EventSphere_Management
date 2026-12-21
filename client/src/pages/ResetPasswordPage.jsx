import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/client';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const { data } = await api.post('/auth/reset-password', { token, password });
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container page-section" style={{ maxWidth: 520 }}>
      <div className="panel">
        <div className="panel-header">
          <div>
            <span className="eyebrow">Account Recovery</span>
            <h1 style={{ margin: 0, fontSize: '1.4rem' }}>Reset Password</h1>
          </div>
        </div>
        <div className="panel-body">
          {error && <div className="alert alert-error">{error}</div>}
          {message && (
            <div className="alert alert-success">
              {message} <Link to="/login">Sign in now</Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="rp-token">Reset Token</label>
              <input
                id="rp-token"
                className="form-input"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="rp-pass">New Password (min 6 chars)</label>
              <input
                id="rp-pass"
                type="password"
                minLength={6}
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">Update Password</button>
          </form>
        </div>
      </div>
    </div>
  );
}
