import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setResult(data);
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
            <h1 style={{ margin: 0, fontSize: '1.4rem' }}>Forgot Password</h1>
          </div>
        </div>
        <div className="panel-body">
          {error && <div className="alert alert-error">{error}</div>}
          {result && (
            <div className="alert alert-success">
              <div>{result.message}</div>
              {result.resetToken && (
                <div style={{ marginTop: 10 }}>
                  <strong>Recovery Token:</strong>{' '}
                  <code style={{ background: '#FFF', padding: '2px 6px', borderRadius: 4 }}>{result.resetToken}</code>
                  <div style={{ marginTop: 8 }}>
                    <Link to={`/reset-password?token=${result.resetToken}`} className="btn btn-primary btn-sm">
                      Proceed to Reset Password
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="fp-email">Account Email</label>
              <input
                id="fp-email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">Generate Reset Token</button>
            <Link to="/login" style={{ fontSize: '0.85rem' }}>Back to Sign In</Link>
          </form>
        </div>
      </div>
    </div>
  );
}
