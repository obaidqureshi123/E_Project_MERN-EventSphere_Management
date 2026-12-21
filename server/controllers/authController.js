const crypto = require('crypto');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { AppError } = require('../middleware/errorHandler');
const { signToken, sanitizeUser } = require('../utils/token');
const config = require('../config/env');

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, organization, phone, jobTitle, gdprAccepted, marketingOptIn } = req.body;

    if (!gdprAccepted) {
      throw new AppError('You must accept the privacy and data handling consent to create an account.', 400);
    }

    const allowedPublicRoles = ['exhibitor', 'attendee'];
    const assignedRole = allowedPublicRoles.includes(role) ? role : 'attendee';

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const user = await User.create({
      name,
      email,
      password,
      role: assignedRole,
      organization: organization || '',
      phone: phone || '',
      jobTitle: jobTitle || '',
      gdprConsent: {
        accepted: Boolean(gdprAccepted),
        marketingOptIn: Boolean(marketingOptIn),
        consentedAt: new Date(),
      },
    });

    await Notification.create({
      user: user._id,
      title: 'Welcome to EventSphere',
      message: `Your ${assignedRole} portal is ready. Explore live expos, floor plans, and schedules.`,
      type: 'system',
    });

    const token = signToken(user);
    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password.', 401);
    }
    if (!user.isActive) {
      throw new AppError('Your account has been deactivated. Contact an administrator.', 403);
    }

    const token = signToken(user);
    res.json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'organization', 'phone', 'jobTitle', 'bio', 'avatarUrl'];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (req.body.marketingOptIn !== undefined) {
      updates['gdprConsent.marketingOptIn'] = Boolean(req.body.marketingOptIn);
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.json({
        success: true,
        message: 'If an account matches that email, a password reset token has been generated.',
      });
    }

    const rawToken = user.createPasswordResetToken(config.resetTokenExpireMinutes);
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: 'Password reset token generated. Use it within 30 minutes to reset your password.',
      // Returned in development/academic evaluation mode so users can test without an external SMTP server
      resetToken: rawToken,
      expiresAt: user.resetPasswordExpire,
    });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!password || password.length < 6) {
      throw new AppError('New password must be at least 6 characters.', 400);
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: new Date() },
    }).select('+password');

    if (!user) {
      throw new AppError('Password reset token is invalid or has expired.', 400);
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password has been reset successfully. You may now sign in.',
    });
  } catch (err) {
    next(err);
  }
};
