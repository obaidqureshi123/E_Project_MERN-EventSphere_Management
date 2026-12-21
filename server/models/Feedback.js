const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', default: null },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: {
      type: String,
      enum: ['suggestion', 'issue', 'expo-review', 'support'],
      default: 'suggestion',
    },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    subject: { type: String, required: [true, 'Subject is required'], trim: true },
    message: { type: String, required: [true, 'Feedback message is required'], trim: true },
    status: {
      type: String,
      enum: ['open', 'in-review', 'resolved'],
      default: 'open',
    },
    adminResponse: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

feedbackSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Feedback', feedbackSchema);
