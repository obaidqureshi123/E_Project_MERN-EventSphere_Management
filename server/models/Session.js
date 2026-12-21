const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', required: true },
    title: { type: String, required: [true, 'Session title is required'], trim: true },
    description: { type: String, trim: true, default: '' },
    speaker: { type: String, required: [true, 'Speaker name is required'], trim: true },
    speakerRole: { type: String, trim: true, default: '' },
    topic: { type: String, required: [true, 'Topic is required'], trim: true },
    track: { type: String, trim: true, default: 'General Track' },
    location: { type: String, required: [true, 'Hall/Room location is required'], trim: true },
    startTime: { type: Date, required: [true, 'Start time is required'] },
    endTime: { type: Date, required: [true, 'End time is required'] },
    capacity: { type: Number, default: 120, min: 5 },
    bookmarkedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    registeredBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

sessionSchema.index({ expo: 1, startTime: 1 });

module.exports = mongoose.model('Session', sessionSchema);
