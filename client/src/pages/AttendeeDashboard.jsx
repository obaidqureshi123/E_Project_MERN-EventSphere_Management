import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Calendar, MessageSquare, MessageSquarePlus, Search, Ticket } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import MessagingPanel from '../components/MessagingPanel';
import FeedbackPanel from '../components/FeedbackPanel';

export default function AttendeeDashboard() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [tab, setTab] = useState('passes');
  const [expos, setExpos] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [exhibitors, setExhibitors] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [msgTarget, setMsgTarget] = useState({ recipientId: '', subject: '' });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadAll = async () => {
    try {
      const [expRes, regRes, sesRes, exhRes] = await Promise.all([
        api.get('/expos'),
        api.get('/registrations'),
        api.get('/sessions'),
        api.get('/applications'),
      ]);
      setExpos(expRes.data.expos || []);
      setRegistrations(regRes.data.registrations || []);
      setSessions(sesRes.data.sessions || []);
      setExhibitors(exhRes.data.applications || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const refresh = () => loadAll();
    socket.on('global:schedule:updated', refresh);
    return () => socket.off('global:schedule:updated', refresh);
  }, [socket]);

  const handleRegisterExpo = async (expoId) => {
    setError('');
    setNotice('');
    try {
      const { data } = await api.post('/registrations', { expoId, passType: 'General Pass' });
      setNotice(`Registered! Ticket Code: ${data.registration.ticketCode}`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleBookmark = async (sessionId) => {
    await api.post(`/sessions/${sessionId}/bookmark`);
    await loadAll();
  };

  const handleToggleSeat = async (sessionId) => {
    try {
      await api.post(`/sessions/${sessionId}/register`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const categories = ['all', ...Array.from(new Set(exhibitors.map((e) => e.category)))];
  const filteredExhibitors = exhibitors.filter((ex) => {
    const matchesCat = categoryFilter === 'all' || ex.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      ex.companyName.toLowerCase().includes(q) ||
      ex.description.toLowerCase().includes(q) ||
      (ex.productsServices || []).some((p) => p.toLowerCase().includes(q));
    return matchesCat && matchesQ;
  });

  const bookmarkedSessions = sessions.filter((s) => s.bookmarkedBy?.includes(user?._id));

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Attendee Experience Hub</span>
          <h1 style={{ margin: 0 }}>Welcome, {user?.name}</h1>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="portal-layout">
        <aside className="portal-sidebar" aria-label="Attendee Navigation">
          {[
            { id: 'passes', label: 'My Expo Passes', icon: <Ticket size={16} /> },
            { id: 'schedule', label: 'Schedule & Bookmarks', icon: <Calendar size={16} /> },
            { id: 'exhibitors', label: 'Exhibitor Directory', icon: <Search size={16} /> },
            { id: 'messages', label: 'Exhibitor Inquiries', icon: <MessageSquare size={16} /> },
            { id: 'feedback', label: 'Feedback & Support', icon: <MessageSquarePlus size={16} /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-tab ${tab === item.id ? 'active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                {item.icon} {item.label}
              </span>
            </button>
          ))}
        </aside>

        <div>
          {tab === 'passes' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Active Expo Registrations & Passes</h3>
                </div>
                <div className="panel-body">
                  {registrations.length === 0 ? (
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>No passes registered yet. Register for an expo below.</p>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                      {registrations.map((reg) => (
                        <div key={reg._id} style={{ padding: 16, border: '1px solid var(--border-color)', borderLeft: '4px solid var(--brand-primary)', borderRadius: 'var(--radius-md)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                            <span className="badge badge-teal">{reg.passType}</span>
                            <span className="badge badge-success">{reg.status}</span>
                          </div>
                          <strong>{reg.expo?.title}</strong>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                            {reg.expo?.location}
                          </div>
                          <div className="tabular-nums" style={{ marginTop: 10, fontSize: '0.86rem', fontWeight: 700, color: 'var(--brand-primary)' }}>
                            Ticket: {reg.ticketCode}
                          </div>
                          <div style={{ marginTop: 10 }}>
                            <Link to={`/expos/${reg.expo?._id}`} className="btn btn-outline btn-sm">
                              Open Floor Plan & Sessions
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Available Expos</h3>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Expo Title</th>
                        <th>Dates & Location</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expos.map((ex) => {
                        const already = registrations.some((r) => r.expo?._id === ex._id && r.status !== 'cancelled');
                        return (
                          <tr key={ex._id}>
                            <td>
                              <strong>{ex.title}</strong>
                              <div style={{ fontSize: '0.8rem', color: 'var(--brand-accent)' }}>{ex.theme}</div>
                            </td>
                            <td className="tabular-nums" style={{ fontSize: '0.82rem' }}>
                              <div>{new Date(ex.startDate).toLocaleDateString()} – {new Date(ex.endDate).toLocaleDateString()}</div>
                              <div style={{ color: 'var(--text-muted)' }}>{ex.location}</div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <Link to={`/expos/${ex._id}`} className="btn btn-outline btn-sm">Floor Plan</Link>
                                {!already && (
                                  <button type="button" className="btn btn-amber btn-sm" onClick={() => handleRegisterExpo(ex._id)}>
                                    Register Pass
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'schedule' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>My Bookmarked Sessions ({bookmarkedSessions.length})</h3>
                </div>
                <div className="panel-body">
                  {bookmarkedSessions.length === 0 ? (
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>Bookmark any session below to receive schedule change notifications.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {bookmarkedSessions.map((s) => (
                        <div key={s._id} style={{ padding: 12, border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                          <div>
                            <strong>{s.title}</strong>
                            <div className="tabular-nums" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                              {s.location} • {new Date(s.startTime).toLocaleString()}
                            </div>
                          </div>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleToggleBookmark(s._id)}>
                            Remove Bookmark
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>All Expo Sessions</h3>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Session & Expo</th>
                        <th>Speaker & Hall</th>
                        <th>Time</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map((s) => {
                        const isBm = s.bookmarkedBy?.includes(user?._id);
                        const isReg = s.registeredBy?.includes(user?._id);
                        return (
                          <tr key={s._id}>
                            <td>
                              <strong>{s.title}</strong>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.expo?.title}</div>
                            </td>
                            <td>
                              <div>{s.speaker}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.location}</div>
                            </td>
                            <td className="tabular-nums" style={{ fontSize: '0.82rem' }}>{new Date(s.startTime).toLocaleString()}</td>
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button type="button" className={`btn btn-sm ${isBm ? 'btn-amber' : 'btn-outline'}`} onClick={() => handleToggleBookmark(s._id)}>
                                  <Bookmark size={13} /> {isBm ? 'Bookmarked' : 'Bookmark'}
                                </button>
                                <button type="button" className={`btn btn-sm ${isReg ? 'btn-primary' : 'btn-outline'}`} onClick={() => handleToggleSeat(s._id)}>
                                  {isReg ? 'Seat Reserved' : 'Reserve Seat'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'exhibitors' && (
            <div className="panel">
              <div className="panel-header">
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Search Exhibitors & Schedule Booth Meetings</h3>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <input
                    className="form-input"
                    placeholder="Search company, product, keyword..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ minWidth: 220 }}
                  />
                  <select className="form-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} style={{ width: 190 }}>
                    {categories.map((c) => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
                  </select>
                </div>
              </div>
              <div className="panel-body">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 16 }}>
                  {filteredExhibitors.map((ex) => (
                    <div key={ex._id} style={{ padding: 16, border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="badge badge-teal">{ex.category}</span>
                        {ex.assignedBooth && (
                          <span className="badge badge-neutral tabular-nums">Booth {ex.assignedBooth.boothNumber}</span>
                        )}
                      </div>
                      <h4 style={{ margin: 0 }}>{ex.companyName}</h4>
                      <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{ex.description}</p>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {(ex.productsServices || []).map((p) => <span key={p} className="badge badge-neutral">{p}</span>)}
                      </div>
                      <div style={{ marginTop: 'auto', paddingTop: 8, display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setMsgTarget({
                              recipientId: ex.exhibitor?._id || '',
                              subject: `Booth Inquiry: ${ex.companyName}`,
                            });
                            setTab('messages');
                          }}
                        >
                          Contact / Book Meeting
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'messages' && (
            <MessagingPanel
              defaultRecipientId={msgTarget.recipientId}
              defaultSubject={msgTarget.subject}
            />
          )}

          {tab === 'feedback' && <FeedbackPanel expos={expos} />}
        </div>
      </div>
    </div>
  );
}
