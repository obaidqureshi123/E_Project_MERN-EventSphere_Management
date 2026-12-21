const Message = require('../models/Message');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { AppError } = require('../middleware/errorHandler');
const { emitUserNotification, getIO } = require('../utils/socket');

exports.sendMessage = async (req, res, next) => {
  try {
    const { recipientId, expoId, subject, body, threadType, appointmentDate } = req.body;
    const recipient = await User.findById(recipientId);
    if (!recipient) throw new AppError('Recipient user not found.', 404);

    let inferredType = threadType;
    if (!inferredType) {
      if (req.user.role === 'attendee' && recipient.role === 'exhibitor') inferredType = 'attendee-exhibitor';
      else if (req.user.role === 'exhibitor' && recipient.role === 'admin') inferredType = 'exhibitor-admin';
      else if (req.user.role === 'exhibitor' && recipient.role === 'exhibitor') inferredType = 'exhibitor-exhibitor';
      else inferredType = 'general';
    }

    const message = await Message.create({
      expo: expoId || null,
      sender: req.user._id,
      recipient: recipientId,
      subject: subject || 'Direct Inquiry',
      body,
      threadType: inferredType,
      appointmentDate: appointmentDate || '',
    });

    const populated = await Message.findById(message._id)
      .populate('sender', 'name email role organization')
      .populate('recipient', 'name email role organization')
      .populate('expo', 'title');

    const notification = await Notification.create({
      user: recipientId,
      expo: expoId || null,
      title: `New message from ${req.user.name}`,
      message: subject ? `${subject}: ${body.slice(0, 80)}` : body.slice(0, 90),
      type: 'message',
    });

    const io = getIO();
    if (io) {
      io.to(`user:${recipientId.toString()}`).emit('message:new', populated);
      io.to(`user:${req.user._id.toString()}`).emit('message:new', populated);
    }
    emitUserNotification(recipientId, notification);

    res.status(201).json({ success: true, messageData: populated });
  } catch (err) {
    next(err);
  }
};

exports.getMessages = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const messages = await Message.find({
      $or: [{ sender: userId }, { recipient: userId }],
    })
      .populate('sender', 'name email role organization')
      .populate('recipient', 'name email role organization')
      .populate('expo', 'title')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ success: true, count: messages.length, messages });
  } catch (err) {
    next(err);
  }
};

exports.markMessageRead = async (req, res, next) => {
  try {
    const msg = await Message.findById(req.params.id);
    if (!msg) throw new AppError('Message not found.', 404);
    if (msg.recipient.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('Access denied.', 403);
    }
    msg.isRead = true;
    await msg.save();
    res.json({ success: true, messageData: msg });
  } catch (err) {
    next(err);
  }
};
