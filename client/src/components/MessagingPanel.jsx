import React, { useEffect, useState } from 'react';
import { Send, Check } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function MessagingPanel({ defaultRecipientId = '', defaultSubject = '' }) {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [recipientId, setRecipientId] = useState(defaultRecipientId);
  const [subject, setSubject] = useState(defaultSubject);
  const [body, setBody] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    try {
      const [msgRes, contactRes] = await Promise.all([
        api.get('/messages'),
        api.get('/users/contacts'),
      ]);
      setMessages(msgRes.data.messages || []);
      setContacts(contactRes.data.users || []);
      if (!recipientId && contactRes.data.users?.length > 0 && !defaultRecipientId) {
        setRecipientId(contactRes.data.users[0]._id);
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (defaultRecipientId) setRecipientId(defaultRecipientId);
    if (defaultSubject) setSubject(defaultSubject);
  }, [defaultRecipientId, defaultSubject]);

  useEffect(() => {
    if (!socket) return;
    const handleNew = (msg) => {
      setMessages((prev) => {
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [msg, ...prev];
      });
    };
    socket.on('message:new', handleNew);
    return () => socket.off('message:new', handleNew);
  }, [socket]);

  const handleSend = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    try {
      const { data } = await api.post('/messages', {
        recipientId,
        subject: subject || 'EventSphere Inquiry',
        body,
        appointmentDate,
      });
      setMessages((prev) => {
        if (prev.some((m) => m._id === data.messageData._id)) return prev;
        return [data.messageData, ...prev];
      });
      setBody('');
      setAppointmentDate('');
      setStatusMsg('Message delivered in real time.');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleMarkRead = async (id) => {
    await api.patch(`/messages/${id}/read`);
    setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, isRead: true } : m)));
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 380px) minmax(0, 1fr)', gap: 20 }}>
      <div className="panel">
        <div className="panel-header">
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Compose Message</h3>
        </div>
        <form onSubmit={handleSend} className="panel-body form-grid">
          {errorMsg && <div className="alert alert-error">{errorMsg}</div>}
          {statusMsg && <div className="alert alert-success">{statusMsg}</div>}

          <div className="form-field">
            <label className="form-label" htmlFor="msg-recipient">Recipient</label>
            <select
              id="msg-recipient"
              className="form-select"
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              required
            >
              <option value="">Select contact...</option>
              {contacts.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.role.toUpperCase()} — {c.organization || c.email})
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="msg-subject">Subject</label>
            <input
              id="msg-subject"
              className="form-input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Booth briefing / Organizer support"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="msg-appt">Preferred Appointment Slot (Optional)</label>
            <input
              id="msg-appt"
              className="form-input"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              placeholder="e.g., Day 1 - 14:30"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="msg-body">Message</label>
            <textarea
              id="msg-body"
              className="form-textarea"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your inquiry, collaboration note, or support request..."
              required
            />
          </div>

          <button type="submit" className="btn btn-primary">
            <Send size={15} /> Send Message
          </button>
        </form>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Conversation Threads</h3>
          <span className="badge badge-neutral tabular-nums">{messages.length} messages</span>
        </div>
        <div className="panel-body">
          {messages.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No messages yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {messages.map((m) => {
                const isIncoming = m.recipient?._id === user?._id;
                return (
                  <div
                    key={m._id}
                    style={{
                      padding: 14,
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)',
                      background: isIncoming && !m.isRead ? 'var(--brand-accent-soft)' : 'var(--bg-surface)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                      <div>
                        <strong style={{ fontSize: '0.92rem' }}>{m.subject}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {isIncoming ? `From: ${m.sender?.name} (${m.sender?.role})` : `To: ${m.recipient?.name} (${m.recipient?.role})`}
                          {m.appointmentDate ? ` • Slot: ${m.appointmentDate}` : ''}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="badge badge-neutral">{m.threadType}</span>
                        {isIncoming && !m.isRead && (
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => handleMarkRead(m._id)}>
                            <Check size={13} /> Mark Read
                          </button>
                        )}
                      </div>
                    </div>
                    <p style={{ margin: '10px 0 6px', fontSize: '0.88rem', color: 'var(--text-primary)' }}>{m.body}</p>
                    <div className="tabular-nums" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {new Date(m.createdAt).toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
