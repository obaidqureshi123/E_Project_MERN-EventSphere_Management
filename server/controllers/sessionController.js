const Session = require('../models/Session');
const Notification = require('../models/Notification');
const { AppError } = require('../middleware/errorHandler');
const { emitExpoUpdate, emitUserNotification } = require('../utils/socket');

exports.getSessions = async (req, res, next) => {
  try {
    const { expoId, topic, search } = req.query;
    const filter = {};
    if (expoId) filter.expo = expoId;
    if (topic && topic !== 'all') filter.topic = topic;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { speaker: { $regex: search, $options: 'i' } },
        { topic: { $regex: search, $options: 'i' } },
      ];
    }

    const sessions = await Session.find(filter)
      .populate('expo', 'title location')
      .sort({ startTime: 1 });

    res.json({ success: true, count: sessions.length, sessions });
  } catch (err) {
    next(err);
  }
};

exports.createSession = async (req, res, next) => {
  try {
    const { expoId, title, description, speaker, speakerRole, topic, track, location, startTime, endTime, capacity } = req.body;
    if (new Date(endTime) <= new Date(startTime)) {
      throw new AppError('Session end time must be after start time.', 400);
    }

    const session = await Session.create({
      expo: expoId,
      title,
      description: description || '',
      speaker,
      speakerRole: speakerRole || '',
      topic,
      track: track || 'General Track',
      location,
      startTime,
      endTime,
      capacity: Number(capacity) || 120,
    });

    emitExpoUpdate(expoId.toString(), 'schedule:updated', { action: 'created', session });
    res.status(201).json({ success: true, session });
  } catch (err) {
    next(err);
  }
};

exports.updateSession = async (req, res, next) => {
  try {
    const session = await Session.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!session) throw new AppError('Session not found.', 404);

    // Notify attendees who bookmarked or registered for this session
    const interestedUsers = Array.from(
      new Set([...session.bookmarkedBy, ...session.registeredBy].map((id) => id.toString()))
    );
    for (const userId of interestedUsers) {
      const notification = await Notification.create({
        user: userId,
        expo: session.expo,
        title: `Schedule Update: ${session.title}`,
        message: `Updated location/time: ${session.location} at ${new Date(session.startTime).toLocaleString()}.`,
        type: 'schedule',
      });
      emitUserNotification(userId, notification);
    }

    emitExpoUpdate(session.expo.toString(), 'schedule:updated', { action: 'updated', session });
    res.json({ success: true, session });
  } catch (err) {
    next(err);
  }
};

exports.deleteSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) throw new AppError('Session not found.', 404);

    const expoId = session.expo.toString();
    await session.deleteOne();

    emitExpoUpdate(expoId, 'schedule:updated', { action: 'deleted', sessionId: req.params.id });
    res.json({ success: true, message: 'Session removed from schedule.' });
  } catch (err) {
    next(err);
  }
};

exports.toggleBookmark = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) throw new AppError('Session not found.', 404);

    const userId = req.user._id.toString();
    const exists = session.bookmarkedBy.some((id) => id.toString() === userId);

    if (exists) {
      session.bookmarkedBy = session.bookmarkedBy.filter((id) => id.toString() !== userId);
    } else {
      session.bookmarkedBy.push(req.user._id);
      const notification = await Notification.create({
        user: req.user._id,
        expo: session.expo,
        title: `Session Reminder Set`,
        message: `Bookmarked "${session.title}" in ${session.location}. You will receive live updates.`,
        type: 'schedule',
      });
      emitUserNotification(req.user._id, notification);
    }

    await session.save();
    res.json({ success: true, bookmarked: !exists, session });
  } catch (err) {
    next(err);
  }
};

exports.toggleSessionRegistration = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) throw new AppError('Session not found.', 404);

    const userId = req.user._id.toString();
    const exists = session.registeredBy.some((id) => id.toString() === userId);

    if (exists) {
      session.registeredBy = session.registeredBy.filter((id) => id.toString() !== userId);
    } else {
      if (session.registeredBy.length >= session.capacity) {
        throw new AppError('This session has reached full seat capacity.', 409);
      }
      session.registeredBy.push(req.user._id);
    }

    await session.save();
    emitExpoUpdate(session.expo.toString(), 'schedule:updated', { action: 'seat-updated', session });
    res.json({ success: true, registered: !exists, session });
  } catch (err) {
    next(err);
  }
};
