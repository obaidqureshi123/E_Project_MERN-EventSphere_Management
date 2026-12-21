const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', default: null },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: String, trim: true, default: 'Direct Inquiry' },
    body: { type: String, required: [true, 'Message body cannot be empty'], trim: true },
    threadType: {
      type: String,
      enum: ['attendee-exhibitor', 'exhibitor-admin', 'exhibitor-exhibitor', 'general'],
      default: 'general',
    },
    appointmentDate: { type: String, trim: true, default: '' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

messageSchema.index({ sender: 1, recipient: 1, createdAt: -1 });
messageSchema.index({ recipient: 1, isRead: 1 });

module.exports = mongoose.model('Message', messageSchema);
