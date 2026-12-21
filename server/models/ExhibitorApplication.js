const mongoose = require('mongoose');

const exhibitorApplicationSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', required: true },
    exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    companyName: { type: String, required: [true, 'Company name is required'], trim: true },
    category: { type: String, required: [true, 'Industry category is required'], trim: true },
    description: { type: String, required: [true, 'Company description is required'], trim: true },
    productsServices: [{ type: String, trim: true }],
    logoUrl: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    contactEmail: { type: String, required: true, trim: true },
    contactPhone: { type: String, trim: true, default: '' },
    documents: [
      {
        label: { type: String, trim: true },
        url: { type: String, trim: true },
      },
    ],
    staffMembers: [
      {
        name: { type: String, trim: true },
        role: { type: String, trim: true },
        email: { type: String, trim: true },
      },
    ],
    preferredBooth: { type: mongoose.Schema.Types.ObjectId, ref: 'Booth', default: null },
    assignedBooth: { type: mongoose.Schema.Types.ObjectId, ref: 'Booth', default: null },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    reviewNotes: { type: String, trim: true, default: '' },
    profileViews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

exhibitorApplicationSchema.index({ expo: 1, exhibitor: 1 }, { unique: true });
exhibitorApplicationSchema.index({ expo: 1, status: 1, category: 1 });

module.exports = mongoose.model('ExhibitorApplication', exhibitorApplicationSchema);
