const mongoose = require('mongoose');

const expoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Expo title is required'],
      trim: true,
      maxlength: 140,
    },
    theme: {
      type: String,
      required: [true, 'Expo theme is required'],
      trim: true,
      maxlength: 140,
    },
    location: {
      type: String,
      required: [true, 'Expo location is required'],
      trim: true,
    },
    venueHall: { type: String, trim: true, default: 'Main Exhibition Hall' },
    description: {
      type: String,
      required: [true, 'Expo description is required'],
      trim: true,
    },
    startDate: { type: Date, required: [true, 'Start date is required'] },
    endDate: { type: Date, required: [true, 'End date is required'] },
    status: {
      type: String,
      enum: ['draft', 'published', 'ongoing', 'completed'],
      default: 'published',
    },
    floorPlan: {
      rows: { type: Number, default: 4, min: 1, max: 12 },
      cols: { type: Number, default: 6, min: 1, max: 12 },
      notes: { type: String, default: 'Standard modular hall layout with central aisle.' },
    },
    capacity: { type: Number, default: 1500, min: 10 },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

expoSchema.index({ status: 1, startDate: 1 });
expoSchema.index({ title: 'text', theme: 'text', location: 'text' });

module.exports = mongoose.model('Expo', expoSchema);
