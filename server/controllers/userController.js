const User = require('../models/User');

exports.getDirectoryContacts = async (req, res, next) => {
  try {
    const { role } = req.query;
    const filter = { isActive: true, _id: { $ne: req.user._id } };
    if (role && ['admin', 'exhibitor', 'attendee'].includes(role)) {
      filter.role = role;
    } else {
      // Allow messaging organizers and exhibitors easily
      filter.role = { $in: ['admin', 'exhibitor'] };
    }

    const users = await User.find(filter)
      .select('name email role organization jobTitle')
      .sort({ role: 1, name: 1 });

    res.json({ success: true, users });
  } catch (err) {
    next(err);
  }
};
