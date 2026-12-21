const mongoose = require('mongoose');

const boothSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', required: true },
    boothNumber: { type: String, required: true, trim: true },
    zone: { type: String, trim: true, default: 'North Pavilion' },
    row: { type: Number, required: true, min: 1 },
    col: { type: Number, required: true, min: 1 },
    size: {
      type: String,
      enum: ['Standard 3x3m', 'Corner 4x4m', 'Island 6x6m', 'Startup Pod'],
      default: 'Standard 3x3m',
    },
    price: { type: Number, default: 1200, min: 0 },
    amenities: [{ type: String }],
    status: {
      type: String,
      enum: ['available', 'reserved', 'occupied', 'maintenance'],
      default: 'available',
    },
    exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'ExhibitorApplication', default: null },
    visitCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

boothSchema.index({ expo: 1, boothNumber: 1 }, { unique: true });
boothSchema.index({ expo: 1, status: 1 });

module.exports = mongoose.model('Booth', boothSchema);
