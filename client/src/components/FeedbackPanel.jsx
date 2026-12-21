import React, { useEffect, useState } from 'react';
import { MessageSquarePlus } from 'lucide-react';
import api from '../api/client';

export default function FeedbackPanel({ expos = [] }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    expoId: '',
    category: 'suggestion',
    rating: 5,
    subject: '',
    message: '',
  });
  const [feedbackAlert, setFeedbackAlert] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadFeedback = async () => {
    try {
      const { data } = await api.get('/feedback');
      setItems(data.feedback || []);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  useEffect(() => {
    loadFeedback();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setFeedbackAlert('');
    try {
      const { data } = await api.post('/feedback', form);
      setItems((prev) => [data.feedback, ...prev]);
      setForm({ expoId: '', category: 'suggestion', rating: 5, subject: '', message: '' });
      setFeedbackAlert('Thank you! Your feedback has been submitted to the EventSphere admin team.');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 380px) minmax(0, 1fr)', gap: 20 }}>
      <div className="panel">
        <div className="panel-header">
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Submit Feedback or Support Request</h3>
        </div>
        <form onSubmit={handleSubmit} className="panel-body form-grid">
          {errorMsg && <div className="alert alert-error">{errorMsg}</div>}
          {feedbackAlert && <div className="alert alert-success">{feedbackAlert}</div>}

          <div className="form-field">
            <label className="form-label" htmlFor="fb-expo">Related Expo (Optional)</label>
            <select
              id="fb-expo"
              className="form-select"
              value={form.expoId}
              onChange={(e) => setForm({ ...form, expoId: e.target.value })}
            >
              <option value="">General Platform Feedback</option>
              {expos.map((ex) => (
                <option key={ex._id} value={ex._id}>{ex.title}</option>
              ))}
            </select>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label" htmlFor="fb-cat">Category</label>
              <select
                id="fb-cat"
                className="form-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="suggestion">Suggestion</option>
                <option value="issue">Technical Issue</option>
                <option value="expo-review">Expo Review</option>
                <option value="support">Organizer Support</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="fb-rating">Rating (1–5)</label>
              <select
                id="fb-rating"
                className="form-select"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>{r} / 5</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="fb-subject">Subject</label>
            <input
              id="fb-subject"
              className="form-input"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Summary of your feedback or issue"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="fb-msg">Details</label>
            <textarea
              id="fb-msg"
              className="form-textarea"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Provide detailed feedback for our operations team..."
              required
            />
          </div>

          <button type="submit" className="btn btn-amber">
            <MessageSquarePlus size={15} /> Submit Feedback
          </button>
        </form>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3 style={{ margin: 0, fontSize: '1rem' }}>My Submitted Tickets & Reviews</h3>
          <span className="badge badge-neutral tabular-nums">{items.length}</span>
        </div>
        <div className="panel-body">
          {items.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>You have not submitted any feedback yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {items.map((item) => (
                <div
                  key={item._id}
                  style={{
                    padding: 14,
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{item.subject}</strong>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <span className="badge badge-neutral">{item.category}</span>
                      <span
                        className={`badge ${
                          item.status === 'resolved'
                            ? 'badge-success'
                            : item.status === 'in-review'
                            ? 'badge-warning'
                            : 'badge-teal'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                  <p style={{ margin: '8px 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {item.message}
                  </p>
                  {item.adminResponse && (
                    <div className="panel-muted" style={{ padding: '10px 12px', marginTop: 8, fontSize: '0.84rem' }}>
                      <strong>Organizer Response:</strong> {item.adminResponse}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
