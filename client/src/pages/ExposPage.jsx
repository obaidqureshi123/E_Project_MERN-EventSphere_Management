import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Search } from 'lucide-react';
import api from '../api/client';

export default function ExposPage() {
  const [expos, setExpos] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadExpos = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/expos', { params: { search, status } });
      setExpos(data.expos || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpos();
  }, [status]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadExpos();
  };

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <span className="eyebrow">Expo Directory</span>
          <h1 style={{ margin: 0 }}>Browse Expos & Floor Plans</h1>
        </div>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <input
              className="form-input"
              style={{ minWidth: 250 }}
              placeholder="Search title, theme, or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            style={{ width: 150 }}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
          </select>
          <button type="submit" className="btn btn-primary">
            <Search size={15} /> Filter
          </button>
        </form>
      </div>

      {loading ? (
        <div className="panel panel-body">Loading expos...</div>
      ) : expos.length === 0 ? (
        <div className="panel panel-body">No matching expos found.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {expos.map((expo) => (
            <div key={expo._id} className="panel panel-body" style={{ display: 'flex', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ flex: '1 1 520px' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                  <span className="badge badge-teal">{expo.status}</span>
                  <span className="tabular-nums" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {expo.stats?.availableBooths ?? 0} of {expo.stats?.totalBooths ?? 0} booths available
                  </span>
                </div>
                <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>{expo.title}</h2>
                <div style={{ color: 'var(--brand-accent)', fontWeight: 600, fontSize: '0.88rem', marginBottom: 8 }}>
                  {expo.theme}
                </div>
                <p style={{ margin: '0 0 10px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  {expo.description}
                </p>
                <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={14} /> {expo.location}
                  </span>
                  <span className="tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Calendar size={14} /> {new Date(expo.startDate).toLocaleDateString()} – {new Date(expo.endDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 180 }}>
                <Link to={`/expos/${expo._id}`} className="btn btn-primary">
                  View Floor Plan & Schedule
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
