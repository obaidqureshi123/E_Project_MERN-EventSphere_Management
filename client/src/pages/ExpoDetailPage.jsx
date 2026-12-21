import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, MapPin, Bookmark, CheckCircle2, Search } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import FloorPlanGrid from '../components/FloorPlanGrid';

export default function ExpoDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();

  const [expo, setExpo] = useState(null);
  const [booths, setBooths] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [exhibitors, setExhibitors] = useState([]);
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [exhibitorQuery, setExhibitorQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadExpo = async () => {
    try {
      const { data } = await api.get(`/expos/${id}`);
      setExpo(data.expo);
      setBooths(data.booths || []);
      setSessions(data.sessions || []);
      setExhibitors(data.exhibitors || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadExpo();
  }, [id]);

  useEffect(() => {
    if (!socket || !id) return;
    socket.emit('expo:join', id);
    const refresh = () => loadExpo();
    socket.on('booth:updated', refresh);
    socket.on('schedule:updated', refresh);
    socket.on('application:reviewed', refresh);
    return () => {
      socket.emit('expo:leave', id);
      socket.off('booth:updated', refresh);
      socket.off('schedule:updated', refresh);
      socket.off('application:reviewed', refresh);
    };
  }, [socket, id]);

  const handleSelectBooth = async (booth) => {
    setSelectedBooth(booth);
    try {
      await api.post(`/booths/${booth._id}/visit`);
    } catch {
      // Non-blocking telemetry
    }
  };

  const handleRegisterExpo = async () => {
    setError('');
    setFeedback('');
    try {
      const { data } = await api.post('/registrations', { expoId: id, passType: 'General Pass' });
      setFeedback(`Registered! Your ticket code is ${data.registration.ticketCode}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleBookmark = async (sessionId) => {
    try {
      await api.post(`/sessions/${sessionId}/bookmark`);
      await loadExpo();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleSessionSeat = async (sessionId) => {
    try {
      await api.post(`/sessions/${sessionId}/register`);
      await loadExpo();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!expo && !error) {
    return <div className="container page-section"><div className="panel panel-body">Loading expo details...</div></div>;
  }

  if (error && !expo) {
    return <div className="container page-section"><div className="alert alert-error">{error}</div></div>;
  }

  const categories = ['all', ...Array.from(new Set(exhibitors.map((e) => e.category)))];
  const filteredExhibitors = exhibitors.filter((ex) => {
    const matchesCat = categoryFilter === 'all' || ex.category === categoryFilter;
    const q = exhibitorQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      ex.companyName.toLowerCase().includes(q) ||
      ex.description.toLowerCase().includes(q) ||
      (ex.productsServices || []).some((p) => p.toLowerCase().includes(q));
    return matchesCat && matchesQ;
  });

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">{expo.theme}</span>
          <h1 style={{ margin: '0 0 8px' }}>{expo.title}</h1>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <MapPin size={15} /> {expo.location} — {expo.venueHall}
            </span>
            <span className="tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Calendar size={15} /> {new Date(expo.startDate).toLocaleDateString()} to {new Date(expo.endDate).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {user ? (
            <button type="button" className="btn btn-amber" onClick={handleRegisterExpo}>
              <CheckCircle2 size={16} /> Register for Expo
            </button>
          ) : (
            <Link to="/login" className="btn btn-amber">
              Sign in to Register
            </Link>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.7fr) minmax(260px, 0.9fr)', gap: 20, marginBottom: 28 }}>
        <FloorPlanGrid
          booths={booths}
          cols={expo.floorPlan?.cols || 6}
          selectedBoothId={selectedBooth?._id}
          onSelectBooth={handleSelectBooth}
        />

        <div className="panel">
          <div className="panel-header">
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Booth Details</h3>
          </div>
          <div className="panel-body">
            {!selectedBooth ? (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                Click any booth tile on the floor plan to inspect zone, amenities, fee, and occupant profile.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 className="tabular-nums" style={{ margin: 0, fontSize: '1.25rem' }}>
                    Booth {selectedBooth.boothNumber}
                  </h4>
                  <span className="badge badge-teal">{selectedBooth.status}</span>
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  <div><strong>Zone:</strong> {selectedBooth.zone}</div>
                  <div><strong>Size:</strong> {selectedBooth.size}</div>
                  <div className="tabular-nums"><strong>Fee:</strong> ${selectedBooth.price.toLocaleString()}</div>
                  <div className="tabular-nums"><strong>Visits Logged:</strong> {selectedBooth.visitCount || 0}</div>
                </div>
                {selectedBooth.amenities?.length > 0 && (
                  <div style={{ fontSize: '0.84rem' }}>
                    <strong>Included Amenities:</strong>
                    <ul style={{ margin: '4px 0 0 18px', padding: 0, color: 'var(--text-secondary)' }}>
                      {selectedBooth.amenities.map((a) => <li key={a}>{a}</li>)}
                    </ul>
                  </div>
                )}
                {selectedBooth.exhibitor && (
                  <div className="panel-muted" style={{ padding: 12, marginTop: 6 }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Assigned Exhibitor</div>
                    <div style={{ fontWeight: 700, marginTop: 2 }}>
                      {selectedBooth.exhibitor.organization || selectedBooth.exhibitor.name}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {selectedBooth.exhibitor.email}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Exhibitor Directory */}
      <section className="panel" style={{ marginBottom: 28 }}>
        <div className="panel-header">
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Searchable Exhibitor Directory</h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Filter participating companies by category, product, or keyword.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <input
                className="form-input"
                placeholder="Search company or product..."
                value={exhibitorQuery}
                onChange={(e) => setExhibitorQuery(e.target.value)}
                style={{ minWidth: 220 }}
              />
            </div>
            <select
              className="form-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{ width: 200 }}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="panel-body">
          {filteredExhibitors.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No approved exhibitors match your filter.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 16 }}>
              {filteredExhibitors.map((ex) => (
                <div key={ex._id} style={{ border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span className="badge badge-teal">{ex.category}</span>
                    {ex.assignedBooth && (
                      <span className="badge badge-neutral tabular-nums">Booth {ex.assignedBooth.boothNumber}</span>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1.02rem', marginBottom: 6 }}>{ex.companyName}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: '0 0 10px' }}>
                    {ex.description}
                  </p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                    {(ex.productsServices || []).map((prod) => (
                      <span key={prod} className="badge badge-neutral">{prod}</span>
                    ))}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Contact: {ex.contactEmail}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Schedule */}
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Event Schedule & Sessions</h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Bookmark sessions for real-time schedule reminders or reserve a workshop seat.
            </p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Time Window</th>
                <th>Session & Speaker</th>
                <th>Topic / Hall</th>
                <th>Seats</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sessions.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ color: 'var(--text-muted)' }}>No sessions scheduled yet.</td>
                </tr>
              ) : (
                sessions.map((s) => {
                  const isBookmarked = user && s.bookmarkedBy?.includes(user._id);
                  const isRegistered = user && s.registeredBy?.includes(user._id);
                  return (
                    <tr key={s._id}>
                      <td className="tabular-nums" style={{ whiteSpace: 'nowrap', fontSize: '0.83rem' }}>
                        <div>{new Date(s.startTime).toLocaleDateString()}</div>
                        <div style={{ color: 'var(--text-muted)' }}>
                          {new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
                          {new Date(s.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td>
                        <strong>{s.title}</strong>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          {s.speaker}{s.speakerRole ? ` — ${s.speakerRole}` : ''}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-neutral">{s.topic}</span>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>{s.location}</div>
                      </td>
                      <td className="tabular-nums">
                        {s.registeredBy?.length || 0} / {s.capacity}
                      </td>
                      <td>
                        {user ? (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className={`btn btn-sm ${isBookmarked ? 'btn-amber' : 'btn-outline'}`}
                              onClick={() => handleToggleBookmark(s._id)}
                            >
                              <Bookmark size={13} /> {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${isRegistered ? 'btn-primary' : 'btn-outline'}`}
                              onClick={() => handleToggleSessionSeat(s._id)}
                            >
                              {isRegistered ? 'Seat Reserved' : 'Reserve Seat'}
                            </button>
                          </div>
                        ) : (
                          <Link to="/login" style={{ fontSize: '0.82rem' }}>Sign in to bookmark</Link>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
