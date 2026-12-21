const crypto = require('crypto');
const Registration = require('../models/Registration');
const Expo = require('../models/Expo');
const Notification = require('../models/Notification');
const { AppError } = require('../middleware/errorHandler');
const { emitExpoUpdate, emitUserNotification } = require('../utils/socket');

exports.registerForExpo = async (req, res, next) => {
  try {
    const { expoId, passType, gdprConsent } = req.body;
    const expo = await Expo.findById(expoId);
    if (!expo) throw new AppError('Expo event not found.', 404);

    const existing = await Registration.findOne({ expo: expoId, attendee: req.user._id });
    if (existing && existing.status !== 'cancelled') {
      throw new AppError('You are already registered for this expo.', 409);
    }

    const ticketCode = `ES-${crypto.randomBytes(3).toString('hex').toUpperCase()}-${Date.now().toString().slice(-4)}`;
    let registration;
    if (existing) {
      existing.status = 'registered';
      existing.passType = passType || existing.passType;
      existing.ticketCode = ticketCode;
      registration = await existing.save();
    } else {
      registration = await Registration.create({
        expo: expoId,
        attendee: req.user._id,
        ticketCode,
        passType: passType || 'General Pass',
        gdprConsent: gdprConsent !== undefined ? Boolean(gdprConsent) : true,
      });
    }

    const notification = await Notification.create({
      user: req.user._id,
      expo: expoId,
      title: `Registered: ${expo.title}`,
      message: `Your ${registration.passType} (${registration.ticketCode}) is confirmed.`,
      type: 'system',
    });

    emitExpoUpdate(expoId.toString(), 'registration:updated', { expoId });
    emitUserNotification(req.user._id, notification);

    res.status(201).json({ success: true, registration });
  } catch (err) {
    next(err);
  }
};

exports.getMyRegistrations = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' && req.query.expoId
      ? { expo: req.query.expoId }
      : { attendee: req.user._id };

    const registrations = await Registration.find(filter)
      .populate('expo', 'title theme location startDate endDate status')
      .populate('attendee', 'name email organization')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: registrations.length, registrations });
  } catch (err) {
    next(err);
  }
};

exports.cancelRegistration = async (req, res, next) => {
  try {
    const reg = await Registration.findById(req.params.id);
    if (!reg) throw new AppError('Registration not found.', 404);
    if (req.user.role !== 'admin' && reg.attendee.toString() !== req.user._id.toString()) {
      throw new AppError('Access denied.', 403);
    }

    reg.status = 'cancelled';
    await reg.save();
    res.json({ success: true, registration: reg });
  } catch (err) {
    next(err);
  }
};
