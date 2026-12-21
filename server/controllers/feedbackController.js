const Feedback = require('../models/Feedback');
const { AppError } = require('../middleware/errorHandler');

exports.createFeedback = async (req, res, next) => {
  try {
    const { expoId, category, rating, subject, message } = req.body;
    const feedback = await Feedback.create({
      expo: expoId || null,
      user: req.user._id,
      category: category || 'suggestion',
      rating: Number(rating) || 5,
      subject,
      message,
    });

    const populated = await Feedback.findById(feedback._id)
      .populate('user', 'name email role')
      .populate('expo', 'title');

    res.status(201).json({ success: true, feedback: populated });
  } catch (err) {
    next(err);
  }
};

exports.getFeedback = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    const items = await Feedback.find(filter)
      .populate('user', 'name email role organization')
      .populate('expo', 'title')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: items.length, feedback: items });
  } catch (err) {
    next(err);
  }
};

exports.updateFeedbackStatus = async (req, res, next) => {
  try {
    const { status, adminResponse } = req.body;
    const item = await Feedback.findByIdAndUpdate(
      req.params.id,
      {
        ...(status ? { status } : {}),
        ...(adminResponse !== undefined ? { adminResponse } : {}),
      },
      { new: true, runValidators: true }
    )
      .populate('user', 'name email role')
      .populate('expo', 'title');

    if (!item) throw new AppError('Feedback entry not found.', 404);
    res.json({ success: true, feedback: item });
  } catch (err) {
    next(err);
  }
};
