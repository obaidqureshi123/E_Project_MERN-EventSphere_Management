import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Building2, Layers, ShieldCheck } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  const [expos, setExpos] = useState([]);

  useEffect(() => {
    api
      .get('/expos')
      .then((res) => setExpos(res.data.expos || []))
      .catch(() => {});
  }, []);

  return (
    <div>
      <section
        style={{
          background: '#FFFFFF',
          borderBottom: '1px solid var(--border-color)',
          padding: '56px 0 52px',
        }}
      >
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(280px, 0.9fr)', gap: 36, alignItems: 'center' }}>
          <div>
            <span className="eyebrow">Enterprise Expo & Trade Show Operations</span>
            <h1 style={{ fontSize: 'clamp(2rem, 3.6vw, 2.9rem)', fontWeight: 800, marginBottom: 16 }}>
              Unite Organizers, Exhibitors, and Attendees on One Real-Time Platform.
            </h1>
            <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', maxWidth: 620, marginBottom: 26 }}>
              EventSphere replaces fragmented spreadsheets and manual booth allocation with interactive floor plans,
              real-time schedule synchronization, searchable exhibitor directories, and exportable operational analytics.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/expos" className="btn btn-primary">
                Explore Active Expos <ArrowRight size={16} />
              </Link>
              {!user ? (
                <Link to="/register" className="btn btn-amber">
                  Create Portal Account
                </Link>
              ) : (
                <Link
                  to={user.role === 'admin' ? '/admin' : user.role === 'exhibitor' ? '/exhibitor' : '/attendee'}
                  className="btn btn-amber"
                >
                  Open My {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal
                </Link>
              )}
            </div>
          </div>

          <div className="panel" style={{ padding: 22, background: 'var(--bg-page)' }}>
            <div className="eyebrow" style={{ marginBottom: 10 }}>Role-Tailored Workspaces</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ padding: 12, background: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--brand-primary)' }}>
                  <ShieldCheck size={16} /> Organizer / Admin Console
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  Expo CRUD, floor-plan booth grids, exhibitor application approvals, session scheduling, and CSV/JSON analytics.
                </div>
              </div>
              <div style={{ padding: 12, background: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--brand-primary)' }}>
                  <Building2 size={16} /> Exhibitor Showcase Portal
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  Submit company profiles, reserve preferred floor booths, manage booth staff, and message organizers or peers.
                </div>
              </div>
              <div style={{ padding: 12, background: '#FFFFFF', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--brand-primary)' }}>
                  <Layers size={16} /> Attendee Experience Hub
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  Register for passes, search exhibitors by product, bookmark sessions, and receive live Socket.io updates.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="page-header">
            <div>
              <span className="eyebrow">Upcoming & Active Trade Shows</span>
              <h2 style={{ margin: 0 }}>Featured Expos</h2>
            </div>
            <Link to="/expos" className="btn btn-outline btn-sm">
              View Full Directory
            </Link>
          </div>

          {expos.length === 0 ? (
            <div className="panel panel-body">No expos published yet. Sign in as Admin to create your first expo.</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 20 }}>
              {expos.map((expo) => (
                <article key={expo._id} className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div className="panel-body" style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span className="badge badge-teal">{expo.status}</span>
                      <span className="tabular-nums" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {expo.stats?.availableBooths ?? 0} / {expo.stats?.totalBooths ?? 0} booths open
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.15rem', marginBottom: 6 }}>{expo.title}</h3>
                    <p style={{ fontSize: '0.86rem', color: 'var(--brand-accent)', fontWeight: 600, margin: '0 0 10px' }}>
                      {expo.theme}
                    </p>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: '0 0 16px' }}>
                      {expo.description}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <MapPin size={14} /> {expo.location} ({expo.venueHall})
                      </span>
                      <span className="tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Calendar size={14} />
                        {new Date(expo.startDate).toLocaleDateString()} — {new Date(expo.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '12px 22px',
                      borderTop: '1px solid var(--border-color)',
                      background: 'var(--bg-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span className="tabular-nums" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {expo.stats?.sessions ?? 0} Sessions • {expo.stats?.exhibitors ?? 0} Exhibitors
                    </span>
                    <Link to={`/expos/${expo._id}`} className="btn btn-primary btn-sm">
                      Open Floor Plan
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
