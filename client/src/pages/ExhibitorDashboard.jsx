import React, { useEffect, useState } from 'react';
import { Building2, Grid, MessageSquare, MessageSquarePlus, Save } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import FloorPlanGrid from '../components/FloorPlanGrid';
import MessagingPanel from '../components/MessagingPanel';
import FeedbackPanel from '../components/FeedbackPanel';

export default function ExhibitorDashboard() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [tab, setTab] = useState('profile');
  const [expos, setExpos] = useState([]);
  const [myApps, setMyApps] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [booths, setBooths] = useState([]);
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [appForm, setAppForm] = useState({
    expoId: '',
    companyName: user?.organization || '',
    category: 'Clean Energy & Microgrids',
    description: '',
    productsServices: '',
    website: '',
    contactEmail: user?.email || '',
    contactPhone: user?.phone || '',
    staffNames: '',
  });

  const loadData = async () => {
    try {
      const [expRes, appRes] = await Promise.all([
        api.get('/expos'),
        api.get('/applications', { params: { scope: 'mine' } }),
      ]);
      const loadedExpos = expRes.data.expos || [];
      setExpos(loadedExpos);
      setMyApps(appRes.data.applications || []);
      if (!selectedExpoId && loadedExpos.length > 0) {
        setSelectedExpoId(loadedExpos[0]._id);
        setAppForm((prev) => ({ ...prev, expoId: loadedExpos[0]._id }));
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
    loadData();
  }, []);

  useEffect(() => {
    if (selectedExpoId) loadBooths(selectedExpoId);
  }, [selectedExpoId]);

  useEffect(() => {
    if (!socket) return;
    const refresh = () => {
      loadData();
      if (selectedExpoId) loadBooths(selectedExpoId);
    };
    socket.on('global:booth:updated', refresh);
    socket.on('global:application:reviewed', refresh);
    return () => {
      socket.off('global:booth:updated', refresh);
      socket.off('global:application:reviewed', refresh);
    };
  }, [socket, selectedExpoId]);

  const handleApply = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const staffMembers = appForm.staffNames
        .split(',')
        .map((n) => n.trim())
        .filter(Boolean)
        .map((name) => ({ name, role: 'Booth Representative', email: appForm.contactEmail }));

      await api.post('/applications', {
        ...appForm,
        staffMembers,
      });
      setNotice('Exhibitor application submitted! You can now reserve a preferred booth on the floor plan.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateCompany = async (app) => {
    setError('');
    setNotice('');
    try {
      await api.put(`/applications/${app._id}`, {
        description: app.description,
        productsServices: app.productsServices,
        website: app.website,
        contactPhone: app.contactPhone,
      });
      setNotice(`Profile updated for ${app.companyName}.`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReserveBooth = async () => {
    if (!selectedBooth) return;
    setError('');
    setNotice('');
    try {
      const { data } = await api.post(`/booths/${selectedBooth._id}/reserve`);
      setNotice(data.message);
      await loadBooths(selectedExpoId);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const currentExpo = expos.find((e) => e._id === selectedExpoId);

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Exhibitor Workspace</span>
          <h1 style={{ margin: 0 }}>Exhibitor Portal — {user?.organization || user?.name}</h1>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      <div className="portal-layout">
        <aside className="portal-sidebar" aria-label="Exhibitor Navigation">
          {[
            { id: 'profile', label: 'Applications & Profile', icon: <Building2 size={16} /> },
            { id: 'booths', label: 'Floor Plan & Booths', icon: <Grid size={16} /> },
            { id: 'messages', label: 'Messages & Collaboration', icon: <MessageSquare size={16} /> },
            { id: 'feedback', label: 'Support & Feedback', icon: <MessageSquarePlus size={16} /> },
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
          {tab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>My Expo Applications & Assigned Booths</h3>
                </div>
                <div className="panel-body">
                  {myApps.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>You have not applied to any expos yet. Submit an application below.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      {myApps.map((app) => (
                        <div key={app._id} style={{ padding: 16, border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                            <div>
                              <strong style={{ fontSize: '1.02rem' }}>{app.companyName}</strong>
                              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                {app.expo?.title} • Booth: <strong>{app.assignedBooth?.boothNumber || app.preferredBooth?.boothNumber || 'Not yet selected'}</strong>
                              </div>
                            </div>
                            <span
                              className={`badge ${
                                app.status === 'approved' ? 'badge-success' : app.status === 'rejected' ? 'badge-danger' : 'badge-warning'
                              }`}
                            >
                              {app.status}
                            </span>
                          </div>
                          <div className="form-grid-2" style={{ marginTop: 10 }}>
                            <div className="form-field">
                              <label className="form-label">Showcased Products / Services</label>
                              <input
                                className="form-input"
                                value={Array.isArray(app.productsServices) ? app.productsServices.join(', ') : app.productsServices}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setMyApps((prev) =>
                                    prev.map((p) => (p._id === app._id ? { ...p, productsServices: val } : p))
                                  );
                                }}
                              />
                            </div>
                            <div className="form-field">
                              <label className="form-label">Website</label>
                              <input
                                className="form-input"
                                value={app.website || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setMyApps((prev) => prev.map((p) => (p._id === app._id ? { ...p, website: val } : p)));
                                }}
                              />
                            </div>
                          </div>
                          <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                              {app.reviewNotes ? `Admin note: ${app.reviewNotes}` : `Staff: ${(app.staffMembers || []).map((s) => s.name).join(', ') || 'Owner'}`}
                            </span>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => handleUpdateCompany(app)}>
                              <Save size={13} /> Save Profile Updates
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Register / Apply for an Expo</h3>
                </div>
                <form onSubmit={handleApply} className="panel-body form-grid">
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label className="form-label">Select Expo</label>
                      <select className="form-select" value={appForm.expoId} onChange={(e) => setAppForm({ ...appForm, expoId: e.target.value })} required>
                        {expos.map((ex) => <option key={ex._id} value={ex._id}>{ex.title}</option>)}
                      </select>
                    </div>
                    <div className="form-field">
                      <label className="form-label">Company Name</label>
                      <input className="form-input" value={appForm.companyName} onChange={(e) => setAppForm({ ...appForm, companyName: e.target.value })} required />
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label className="form-label">Industry Category</label>
                      <input className="form-input" value={appForm.category} onChange={(e) => setAppForm({ ...appForm, category: e.target.value })} required />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Products / Services (comma-separated)</label>
                      <input className="form-input" value={appForm.productsServices} onChange={(e) => setAppForm({ ...appForm, productsServices: e.target.value })} placeholder="Solar Inverter, Microgrid BMS" required />
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="form-field">
                      <label className="form-label">Booth Staff Names (comma-separated)</label>
                      <input className="form-input" value={appForm.staffNames} onChange={(e) => setAppForm({ ...appForm, staffNames: e.target.value })} placeholder="Marcus Chen, Hannah Lin" />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Company Website</label>
                      <input className="form-input" value={appForm.website} onChange={(e) => setAppForm({ ...appForm, website: e.target.value })} placeholder="https://company.com" />
                    </div>
                  </div>
                  <div className="form-field">
                    <label className="form-label">Company & Showcase Description</label>
                    <textarea className="form-textarea" value={appForm.description} onChange={(e) => setAppForm({ ...appForm, description: e.target.value })} required />
                  </div>
                  <button type="submit" className="btn btn-primary">Submit Exhibitor Application</button>
                </form>
              </div>
            </div>
          )}

          {tab === 'booths' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="panel panel-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <strong>Select Expo Floor Plan:</strong>
                </div>
                <select
                  className="form-select"
                  style={{ maxWidth: 420 }}
                  value={selectedExpoId}
                  onChange={(e) => {
                    setSelectedExpoId(e.target.value);
                    setSelectedBooth(null);
                  }}
                >
                  {expos.map((ex) => <option key={ex._id} value={ex._id}>{ex.title}</option>)}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.7fr) minmax(260px, 0.9fr)', gap: 20 }}>
                <FloorPlanGrid
                  title={`Floor Plan — ${currentExpo?.title || ''}`}
                  booths={booths}
                  cols={currentExpo?.floorPlan?.cols || 6}
                  selectedBoothId={selectedBooth?._id}
                  onSelectBooth={setSelectedBooth}
                />

                <div className="panel">
                  <div className="panel-header">
                    <h3 style={{ margin: 0, fontSize: '1rem' }}>Booth Reservation</h3>
                  </div>
                  <div className="panel-body">
                    {!selectedBooth ? (
                      <p style={{ color: 'var(--text-muted)', margin: 0 }}>Click an available booth on the map to inspect details and reserve your space.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong className="tabular-nums" style={{ fontSize: '1.2rem' }}>Booth {selectedBooth.boothNumber}</strong>
                          <span className="badge badge-teal">{selectedBooth.status}</span>
                        </div>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                          <div><strong>Zone:</strong> {selectedBooth.zone}</div>
                          <div><strong>Size:</strong> {selectedBooth.size}</div>
                          <div className="tabular-nums"><strong>Fee:</strong> ${selectedBooth.price.toLocaleString()}</div>
                        </div>
                        {selectedBooth.status === 'available' ? (
                          <button type="button" className="btn btn-amber" onClick={handleReserveBooth}>
                            Reserve Booth {selectedBooth.boothNumber}
                          </button>
                        ) : (
                          <div className="alert alert-info" style={{ marginBottom: 0 }}>
                            This booth is currently {selectedBooth.status}.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'messages' && <MessagingPanel />}
          {tab === 'feedback' && <FeedbackPanel expos={expos} />}
        </div>
      </div>
    </div>
  );
}
