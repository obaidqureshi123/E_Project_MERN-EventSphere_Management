const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', required: true },
    attendee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ticketCode: { type: String, required: true, unique: true },
    passType: {
      type: String,
      enum: ['General Pass', 'VIP Pass', 'Workshop Pass'],
      default: 'General Pass',
    },
    status: {
      type: String,
      enum: ['registered', 'checked-in', 'cancelled'],
      default: 'registered',
    },
    gdprConsent: { type: Boolean, default: true },
  },
  { timestamps: true }
);

registrationSchema.index({ expo: 1, attendee: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
