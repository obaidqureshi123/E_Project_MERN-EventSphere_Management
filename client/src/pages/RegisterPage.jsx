import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'attendee',
    organization: '',
    jobTitle: '',
    phone: '',
    gdprAccepted: false,
    marketingOptIn: false,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const created = await register(form);
      navigate(created.role === 'exhibitor' ? '/exhibitor' : '/attendee');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-section" style={{ maxWidth: 620 }}>
      <div className="panel">
        <div className="panel-header">
          <div>
            <span className="eyebrow">Account Onboarding</span>
            <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Register for EventSphere</h1>
          </div>
        </div>
        <div className="panel-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-grid-2">
              <div className="form-field">
                <label className="form-label" htmlFor="reg-name">Full Name</label>
                <input
                  id="reg-name"
                  className="form-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-role">Portal Role</label>
                <select
                  id="reg-role"
                  className="form-select"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="attendee">Attendee</option>
                  <option value="exhibitor">Exhibitor</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label className="form-label" htmlFor="reg-email">Work Email</label>
                <input
                  id="reg-email"
                  type="email"
                  className="form-input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-pass">Password (min 6 chars)</label>
                <input
                  id="reg-pass"
                  type="password"
                  minLength={6}
                  className="form-input"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label className="form-label" htmlFor="reg-org">Company / Organization</label>
                <input
                  id="reg-org"
                  className="form-input"
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-phone">Phone Number</label>
                <input
                  id="reg-phone"
                  className="form-input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="panel-muted" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: '0.86rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.gdprAccepted}
                  onChange={(e) => setForm({ ...form, gdprAccepted: e.target.checked })}
                  required
                />
                <span>
                  <strong>GDPR Privacy Consent (Required):</strong> I consent to EventSphere storing my registration
                  profile and event participation records in accordance with enterprise privacy standards.
                </span>
              </label>

              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: '0.84rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={form.marketingOptIn}
                  onChange={(e) => setForm({ ...form, marketingOptIn: e.target.checked })}
                />
                <span>Receive optional reminders for upcoming expos and exhibitor announcements.</span>
              </label>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>

            <div style={{ fontSize: '0.85rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Already registered? <Link to="/login">Sign in here</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
