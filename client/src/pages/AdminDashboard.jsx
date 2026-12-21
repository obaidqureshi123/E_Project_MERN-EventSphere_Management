import React, { useEffect, useState } from 'react';
import { BarChart3, CalendarDays, ClipboardList, Download, Grid, MessageSquare, Plus, Trash2, Edit3 } from 'lucide-react';
import api from '../api/client';
import { useSocket } from '../context/SocketContext';
import FloorPlanGrid from '../components/FloorPlanGrid';
import MessagingPanel from '../components/MessagingPanel';

export default function AdminDashboard() {
  const { socket } = useSocket();
  const [tab, setTab] = useState('analytics');
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [booths, setBooths] = useState([]);
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [applications, setApplications] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [overview, setOverview] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Forms
  const [editingExpoId, setEditingExpoId] = useState(null);
  const [expoForm, setExpoForm] = useState({
    title: '',
    theme: '',
    location: '',
    venueHall: 'Main Exhibition Hall',
    description: '',
    startDate: '',
    endDate: '',
    rows: 4,
    cols: 6,
    capacity: 1500,
    status: 'published',
  });

  const [sessionForm, setSessionForm] = useState({
    expoId: '',
    title: '',
    speaker: '',
    speakerRole: '',
    topic: '',
    location: '',
    startTime: '',
    endTime: '',
    capacity: 120,
    description: '',
  });
  const [editingSessionId, setEditingSessionId] = useState(null);

  const [boothEdit, setBoothEdit] = useState({ size: 'Standard 3x3m', price: 1200, status: 'available', zone: '' });
  const [reviewBoothMap, setReviewBoothMap] = useState({});
  const [reviewNoteMap, setReviewNoteMap] = useState({});
  const [fbReplyMap, setFbReplyMap] = useState({});

  const loadAll = async () => {
    try {
      const [expRes, appRes, sesRes, fbRes, ovRes] = await Promise.all([
        api.get('/expos'),
        api.get('/applications'),
        api.get('/sessions'),
        api.get('/feedback'),
        api.get('/analytics/overview'),
      ]);
      const loadedExpos = expRes.data.expos || [];
      setExpos(loadedExpos);
      setApplications(appRes.data.applications || []);
      setSessions(sesRes.data.sessions || []);
      setFeedbackList(fbRes.data.feedback || []);
      setOverview(ovRes.data.overview);

      if (!selectedExpoId && loadedExpos.length > 0) {
        setSelectedExpoId(loadedExpos[0]._id);
      }
      if (!sessionForm.expoId && loadedExpos.length > 0) {
        setSessionForm((prev) => ({ ...prev, expoId: loadedExpos[0]._id }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const loadBooths = async (expoId) => {
    if (!expoId) return;
    const { data } = await api.get(`/booths/expo/${expoId}`);
    setBooths(data.booths || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (selectedExpoId) loadBooths(selectedExpoId);
  }, [selectedExpoId]);

  useEffect(() => {
    if (!socket) return;
    const onRealtime = () => {
      loadAll();
      if (selectedExpoId) loadBooths(selectedExpoId);
    };
    socket.on('global:booth:updated', onRealtime);
    socket.on('global:schedule:updated', onRealtime);
    socket.on('global:registration:updated', onRealtime);
    return () => {
      socket.off('global:booth:updated', onRealtime);
      socket.off('global:schedule:updated', onRealtime);
      socket.off('global:registration:updated', onRealtime);
    };
  }, [socket, selectedExpoId]);

  const handleSaveExpo = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const payload = {
        title: expoForm.title,
        theme: expoForm.theme,
        location: expoForm.location,
        venueHall: expoForm.venueHall,
        description: expoForm.description,
        startDate: expoForm.startDate,
        endDate: expoForm.endDate,
        status: expoForm.status,
        capacity: Number(expoForm.capacity),
        floorPlan: { rows: Number(expoForm.rows), cols: Number(expoForm.cols) },
      };
      if (editingExpoId) {
        await api.put(`/expos/${editingExpoId}`, payload);
        setNotice('Expo updated successfully.');
      } else {
        await api.post('/expos', payload);
        setNotice('Expo created with automated floor-plan booth grid.');
      }
      setEditingExpoId(null);
      setExpoForm({
        title: '', theme: '', location: '', venueHall: 'Main Exhibition Hall',
        description: '', startDate: '', endDate: '', rows: 4, cols: 6, capacity: 1500, status: 'published',
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditExpo = (ex) => {
    setEditingExpoId(ex._id);
    setExpoForm({
      title: ex.title,
      theme: ex.theme,
      location: ex.location,
      venueHall: ex.venueHall || 'Main Exhibition Hall',
      description: ex.description,
      startDate: ex.startDate ? ex.startDate.slice(0, 10) : '',
      endDate: ex.endDate ? ex.endDate.slice(0, 10) : '',
      rows: ex.floorPlan?.rows || 4,
      cols: ex.floorPlan?.cols || 6,
      capacity: ex.capacity || 1500,
      status: ex.status || 'published',
    });
  };

  const handleDeleteExpo = async (id) => {
    setError('');
    try {
      await api.delete(`/expos/${id}`);
      setNotice('Expo removed.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReviewApplication = async (appId, status) => {
    setError('');
    setNotice('');
    try {
      await api.patch(`/applications/${appId}/review`, {
        status,
        assignedBoothId: reviewBoothMap[appId] || undefined,
        reviewNotes: reviewNoteMap[appId] || '',
      });
      setNotice(`Application marked ${status}.`);
      await loadAll();
      if (selectedExpoId) await loadBooths(selectedExpoId);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSelectBooth = (booth) => {
    setSelectedBooth(booth);
    setBoothEdit({
      size: booth.size,
      price: booth.price,
      status: booth.status,
      zone: booth.zone,
    });
  };

  const handleUpdateBooth = async (e) => {
    e.preventDefault();
    if (!selectedBooth) return;
    setError('');
    try {
      await api.put(`/booths/${selectedBooth._id}`, boothEdit);
      setNotice(`Booth ${selectedBooth.boothNumber} updated.`);
      await loadBooths(selectedExpoId);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveSession = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      if (editingSessionId) {
        await api.put(`/sessions/${editingSessionId}`, sessionForm);
        setNotice('Session updated and bookmarked attendees notified.');
      } else {
        await api.post('/sessions', sessionForm);
        setNotice('Session added to schedule.');
      }
      setEditingSessionId(null);
      setSessionForm((prev) => ({
        ...prev, title: '', speaker: '', speakerRole: '', topic: '', location: '', startTime: '', endTime: '', capacity: 120, description: '',
      }));
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteSession = async (id) => {
    await api.delete(`/sessions/${id}`);
    setNotice('Session deleted.');
    await loadAll();
  };

  const handleExportReport = async (type, format) => {
    try {
      const response = await api.get('/analytics/export', {
        params: { type, format },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `eventsphere-${type}-report.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateFeedback = async (id, status) => {
    await api.patch(`/feedback/${id}`, { status, adminResponse: fbReplyMap[id] || '' });
    setNotice('Feedback ticket updated.');
    await loadAll();
  };

  const currentExpo = expos.find((e) => e._id === selectedExpoId);

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Organizer Operations Console</span>
          <h1 style={{ margin: 0 }}>Admin & Expo Management</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleExportReport('sessions', 'csv')}>
            <Download size={14} /> Export Sessions CSV
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleExportReport('booths', 'csv')}>
            <Download size={14} /> Export Booths CSV
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleExportReport('attendees', 'json')}>
            <Download size={14} /> Export Attendees JSON
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="portal-layout">
        <aside className="portal-sidebar" aria-label="Admin Navigation">
          {[
            { id: 'analytics', label: 'Analytics & Reports', icon: <BarChart3 size={16} /> },
            { id: 'expos', label: 'Expos & Floor Plans', icon: <Grid size={16} /> },
            { id: 'exhibitors', label: 'Exhibitor Approvals', icon: <ClipboardList size={16} /> },
            { id: 'schedule', label: 'Schedule & Sessions', icon: <CalendarDays size={16} /> },
            { id: 'messages', label: 'Messages & Feedback', icon: <MessageSquare size={16} /> },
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
          {tab === 'analytics' && overview && (
            <>
              <div className="kpi-strip">
                <div className="kpi-box">
                  <div className="kpi-label">Active Expos</div>
                  <div className="kpi-value">{overview.totalExpos}</div>
                  <div className="kpi-sub">Published & ongoing</div>
                </div>
                <div className="kpi-box">
                  <div className="kpi-label">Attendee Passes</div>
                  <div className="kpi-value">{overview.totalRegistrations}</div>
                  <div className="kpi-sub">Confirmed registrations</div>
                </div>
                <div className="kpi-box amber">
                  <div className="kpi-label">Booth Occupancy</div>
                  <div className="kpi-value">
                    {overview.boothStats.occupied + overview.boothStats.reserved} / {overview.boothStats.total}
                  </div>
                  <div className="kpi-sub">{overview.boothStats.totalTraffic} recorded booth visits</div>
                </div>
                <div className="kpi-box amber">
                  <div className="kpi-label">Pending Applications</div>
                  <div className="kpi-value">{overview.applicationStats.pending}</div>
                  <div className="kpi-sub">Avg feedback rating: {overview.avgFeedbackRating || '—'} / 5</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
                <div className="panel">
                  <div className="panel-header">
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Session Popularity (Bookmarks + Seats)</h3>
                  </div>
                  <div className="panel-body">
                    {overview.sessionPopularity.map((s) => {
                      const pct = Math.min(100, Math.round(((s.bookmarks + s.registrations) / Math.max(1, s.capacity)) * 100));
                      return (
                        <div key={s.id} style={{ marginBottom: 14 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                            <strong style={{ maxWidth: '72%' }}>{s.title}</strong>
                            <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                              {s.bookmarks} bm / {s.registrations} seats
                            </span>
                          </div>
                          <div style={{ height: 8, background: 'var(--bg-subtle)', borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{ width: `${Math.max(8, pct)}%`, height: '100%', background: 'var(--brand-primary)' }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-header">
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Booth Traffic & Exhibitor Engagement</h3>
                  </div>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Booth</th>
                          <th>Company</th>
                          <th>Status</th>
                          <th>Visits</th>
                        </tr>
                      </thead>
                      <tbody>
                        {overview.boothTraffic.map((b) => (
                          <tr key={b.id}>
                            <td className="tabular-nums"><strong>{b.boothNumber}</strong></td>
                            <td>{b.companyName}</td>
                            <td><span className="badge badge-teal">{b.status}</span></td>
                            <td className="tabular-nums">{b.visitCount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'expos' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                    {editingExpoId ? 'Edit Expo Event' : 'Create New Expo Event'}
                  </h3>
                </div>
                <form onSubmit={handleSaveExpo} className="panel-body form-grid">
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label className="form-label">Expo Title</label>
                      <input className="form-input" value={expoForm.title} onChange={(e) => setExpoForm({ ...expoForm, title: e.target.value })} required />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Theme / Track Focus</label>
                      <input className="form-input" value={expoForm.theme} onChange={(e) => setExpoForm({ ...expoForm, theme: e.target.value })} required />
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label className="form-label">Location / City</label>
                      <input className="form-input" value={expoForm.location} onChange={(e) => setExpoForm({ ...expoForm, location: e.target.value })} required />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Venue Hall</label>
                      <input className="form-input" value={expoForm.venueHall} onChange={(e) => setExpoForm({ ...expoForm, venueHall: e.target.value })} />
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label className="form-label">Start Date</label>
                      <input type="date" className="form-input" value={expoForm.startDate} onChange={(e) => setExpoForm({ ...expoForm, startDate: e.target.value })} required />
                    </div>
                    <div className="form-field">
                      <label className="form-label">End Date</label>
                      <input type="date" className="form-input" value={expoForm.endDate} onChange={(e) => setExpoForm({ ...expoForm, endDate: e.target.value })} required />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
                    <div className="form-field">
                      <label className="form-label">Floor Rows</label>
                      <input type="number" min={1} max={10} className="form-input" value={expoForm.rows} onChange={(e) => setExpoForm({ ...expoForm, rows: e.target.value })} />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Floor Cols</label>
                      <input type="number" min={1} max={10} className="form-input" value={expoForm.cols} onChange={(e) => setExpoForm({ ...expoForm, cols: e.target.value })} />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Attendee Capacity</label>
                      <input type="number" min={50} className="form-input" value={expoForm.capacity} onChange={(e) => setExpoForm({ ...expoForm, capacity: e.target.value })} />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Status</label>
                      <select className="form-select" value={expoForm.status} onChange={(e) => setExpoForm({ ...expoForm, status: e.target.value })}>
                        <option value="published">Published</option>
                        <option value="ongoing">Ongoing</option>
                        <option value="draft">Draft</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Description</label>
                    <textarea className="form-textarea" value={expoForm.description} onChange={(e) => setExpoForm({ ...expoForm, description: e.target.value })} required />
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button type="submit" className="btn btn-primary">
                      <Plus size={15} /> {editingExpoId ? 'Save Changes' : 'Create Expo & Generate Booths'}
                    </button>
                    {editingExpoId && (
                      <button type="button" className="btn btn-outline" onClick={() => setEditingExpoId(null)}>
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Existing Expos</h3>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Expo</th>
                        <th>Dates</th>
                        <th>Booths</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expos.map((ex) => (
                        <tr key={ex._id}>
                          <td>
                            <strong>{ex.title}</strong>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{ex.location}</div>
                          </td>
                          <td className="tabular-nums" style={{ fontSize: '0.82rem' }}>
                            {new Date(ex.startDate).toLocaleDateString()} – {new Date(ex.endDate).toLocaleDateString()}
                          </td>
                          <td className="tabular-nums">{ex.stats?.availableBooths ?? 0} / {ex.stats?.totalBooths ?? 0} open</td>
                          <td><span className="badge badge-teal">{ex.status}</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelectedExpoId(ex._id)}>
                                Floor Plan
                              </button>
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => handleEditExpo(ex)}>
                                <Edit3 size={13} />
                              </button>
                              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteExpo(ex._id)}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Floor Plan Booth Editor */}
              {currentExpo && (
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.7fr) minmax(260px, 0.9fr)', gap: 20 }}>
                  <FloorPlanGrid
                    title={`Floor Plan Editor — ${currentExpo.title}`}
                    booths={booths}
                    cols={currentExpo.floorPlan?.cols || 6}
                    selectedBoothId={selectedBooth?._id}
                    onSelectBooth={handleSelectBooth}
                  />
                  <div className="panel">
                    <div className="panel-header">
                      <h3 style={{ margin: 0, fontSize: '1rem' }}>Manage Booth</h3>
                    </div>
                    <div className="panel-body">
                      {!selectedBooth ? (
                        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Select a booth on the floor plan to modify pricing, status, or size.</p>
                      ) : (
                        <form onSubmit={handleUpdateBooth} className="form-grid">
                          <div><strong>Booth {selectedBooth.boothNumber}</strong></div>
                          <div className="form-field">
                            <label className="form-label">Zone</label>
                            <input className="form-input" value={boothEdit.zone} onChange={(e) => setBoothEdit({ ...boothEdit, zone: e.target.value })} />
                          </div>
                          <div className="form-field">
                            <label className="form-label">Size</label>
                            <select className="form-select" value={boothEdit.size} onChange={(e) => setBoothEdit({ ...boothEdit, size: e.target.value })}>
                              <option value="Standard 3x3m">Standard 3x3m</option>
                              <option value="Corner 4x4m">Corner 4x4m</option>
                              <option value="Island 6x6m">Island 6x6m</option>
                              <option value="Startup Pod">Startup Pod</option>
                            </select>
                          </div>
                          <div className="form-field">
                            <label className="form-label">Price (USD)</label>
                            <input type="number" className="form-input" value={boothEdit.price} onChange={(e) => setBoothEdit({ ...boothEdit, price: Number(e.target.value) })} />
                          </div>
                          <div className="form-field">
                            <label className="form-label">Status</label>
                            <select className="form-select" value={boothEdit.status} onChange={(e) => setBoothEdit({ ...boothEdit, status: e.target.value })}>
                              <option value="available">Available</option>
                              <option value="reserved">Reserved</option>
                              <option value="occupied">Occupied</option>
                              <option value="maintenance">Maintenance</option>
                            </select>
                          </div>
                          <button type="submit" className="btn btn-primary">Save Booth Details</button>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'exhibitors' && (
            <div className="panel">
              <div className="panel-header">
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Exhibitor Applications & Booth Assignment</h3>
                <span className="badge badge-neutral tabular-nums">{applications.length} total</span>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Company & Expo</th>
                      <th>Products & Docs</th>
                      <th>Booth Request</th>
                      <th>Status</th>
                      <th>Organizer Review</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => (
                      <tr key={app._id}>
                        <td>
                          <strong>{app.companyName}</strong>
                          <div style={{ fontSize: '0.8rem', color: 'var(--brand-accent)' }}>{app.category}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{app.expo?.title}</div>
                        </td>
                        <td style={{ fontSize: '0.82rem' }}>
                          <div>{(app.productsServices || []).join(', ')}</div>
                          <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>{app.contactEmail}</div>
                        </td>
                        <td className="tabular-nums" style={{ fontSize: '0.82rem' }}>
                          <div>Pref: {app.preferredBooth?.boothNumber || 'None'}</div>
                          <div>Assigned: <strong>{app.assignedBooth?.boothNumber || '—'}</strong></div>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              app.status === 'approved' ? 'badge-success' : app.status === 'rejected' ? 'badge-danger' : 'badge-warning'
                            }`}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td style={{ minWidth: 230 }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <input
                              className="form-input"
                              placeholder="Review note..."
                              value={reviewNoteMap[app._id] ?? app.reviewNotes ?? ''}
                              onChange={(e) => setReviewNoteMap({ ...reviewNoteMap, [app._id]: e.target.value })}
                            />
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleReviewApplication(app._id, 'approved')}>
                                Approve
                              </button>
                              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleReviewApplication(app._id, 'rejected')}>
                                Reject
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'schedule' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                    {editingSessionId ? 'Update Session' : 'Create Schedule Session'}
                  </h3>
                </div>
                <form onSubmit={handleSaveSession} className="panel-body form-grid">
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label className="form-label">Expo</label>
                      <select className="form-select" value={sessionForm.expoId} onChange={(e) => setSessionForm({ ...sessionForm, expoId: e.target.value })} required>
                        {expos.map((ex) => <option key={ex._id} value={ex._id}>{ex.title}</option>)}
                      </select>
                    </div>
                    <div className="form-field">
                      <label className="form-label">Session Title</label>
                      <input className="form-input" value={sessionForm.title} onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })} required />
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label className="form-label">Speaker Name</label>
                      <input className="form-input" value={sessionForm.speaker} onChange={(e) => setSessionForm({ ...sessionForm, speaker: e.target.value })} required />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Topic</label>
                      <input className="form-input" value={sessionForm.topic} onChange={(e) => setSessionForm({ ...sessionForm, topic: e.target.value })} required />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12 }}>
                    <div className="form-field">
                      <label className="form-label">Hall / Room</label>
                      <input className="form-input" value={sessionForm.location} onChange={(e) => setSessionForm({ ...sessionForm, location: e.target.value })} required />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Start Time</label>
                      <input type="datetime-local" className="form-input" value={sessionForm.startTime} onChange={(e) => setSessionForm({ ...sessionForm, startTime: e.target.value })} required />
                    </div>
                    <div className="form-field">
                      <label className="form-label">End Time</label>
                      <input type="datetime-local" className="form-input" value={sessionForm.endTime} onChange={(e) => setSessionForm({ ...sessionForm, endTime: e.target.value })} required />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Capacity</label>
                      <input type="number" className="form-input" value={sessionForm.capacity} onChange={(e) => setSessionForm({ ...sessionForm, capacity: Number(e.target.value) })} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button type="submit" className="btn btn-primary">
                      {editingSessionId ? 'Update Session' : 'Publish Session'}
                    </button>
                    {editingSessionId && (
                      <button type="button" className="btn btn-outline" onClick={() => setEditingSessionId(null)}>Cancel</button>
                    )}
                  </div>
                </form>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Scheduled Sessions</h3>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Session</th>
                        <th>Speaker & Topic</th>
                        <th>Location & Window</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map((s) => (
                        <tr key={s._id}>
                          <td>
                            <strong>{s.title}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.expo?.title}</div>
                          </td>
                          <td>
                            <div>{s.speaker}</div>
                            <span className="badge badge-neutral">{s.topic}</span>
                          </td>
                          <td className="tabular-nums" style={{ fontSize: '0.82rem' }}>
                            <div>{s.location}</div>
                            <div style={{ color: 'var(--text-muted)' }}>{new Date(s.startTime).toLocaleString()}</div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => {
                                  setEditingSessionId(s._id);
                                  setSessionForm({
                                    expoId: s.expo?._id || s.expo,
                                    title: s.title,
                                    speaker: s.speaker,
                                    speakerRole: s.speakerRole || '',
                                    topic: s.topic,
                                    location: s.location,
                                    startTime: s.startTime ? s.startTime.slice(0, 16) : '',
                                    endTime: s.endTime ? s.endTime.slice(0, 16) : '',
                                    capacity: s.capacity,
                                    description: s.description || '',
                                  });
                                }}
                              >
                                <Edit3 size={13} />
                              </button>
                              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteSession(s._id)}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'messages' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <MessagingPanel />
              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>User Feedback & Support Tickets</h3>
                </div>
                <div className="panel-body">
                  {feedbackList.length === 0 ? (
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>No feedback tickets submitted yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {feedbackList.map((fb) => (
                        <div key={fb._id} style={{ padding: 14, border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                            <div>
                              <strong>{fb.subject}</strong>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                {fb.user?.name} ({fb.user?.role}) • Rating: {fb.rating}/5
                              </div>
                            </div>
                            <span className="badge badge-teal">{fb.status}</span>
                          </div>
                          <p style={{ margin: '8px 0', fontSize: '0.88rem' }}>{fb.message}</p>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <input
                              className="form-input"
                              style={{ flex: 1, minWidth: 220 }}
                              placeholder="Write organizer response..."
                              value={fbReplyMap[fb._id] ?? fb.adminResponse ?? ''}
                              onChange={(e) => setFbReplyMap({ ...fbReplyMap, [fb._id]: e.target.value })}
                            />
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => handleUpdateFeedback(fb._id, 'in-review')}>
                              Mark In-Review
                            </button>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => handleUpdateFeedback(fb._id, 'resolved')}>
                              Resolve
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
