const ExhibitorApplication = require('../models/ExhibitorApplication');
const Booth = require('../models/Booth');
const Expo = require('../models/Expo');
const Notification = require('../models/Notification');
const { AppError } = require('../middleware/errorHandler');
const { emitExpoUpdate, emitUserNotification } = require('../utils/socket');

exports.applyForExpo = async (req, res, next) => {
  try {
    const {
      expoId,
      companyName,
      category,
      description,
      productsServices,
      logoUrl,
      website,
      contactEmail,
      contactPhone,
      documents,
      staffMembers,
    } = req.body;

    const expo = await Expo.findById(expoId);
    if (!expo) throw new AppError('Target expo not found.', 404);

    const existing = await ExhibitorApplication.findOne({ expo: expoId, exhibitor: req.user._id });
    if (existing) {
      throw new AppError('You have already submitted an exhibitor application for this expo.', 409);
    }

    const parsedProducts = Array.isArray(productsServices)
      ? productsServices
      : typeof productsServices === 'string'
      ? productsServices.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const application = await ExhibitorApplication.create({
      expo: expoId,
      exhibitor: req.user._id,
      companyName,
      category,
      description,
      productsServices: parsedProducts,
      logoUrl: logoUrl || '',
      website: website || '',
      contactEmail: contactEmail || req.user.email,
      contactPhone: contactPhone || req.user.phone || '',
      documents: Array.isArray(documents) ? documents : [],
      staffMembers: Array.isArray(staffMembers) ? staffMembers : [],
    });

    res.status(201).json({
      success: true,
      message: 'Exhibitor application submitted for organizer review.',
      application,
    });
  } catch (err) {
    next(err);
  }
};

exports.getApplications = async (req, res, next) => {
  try {
    const { expoId, status, category, search } = req.query;
    const filter = {};

    if (req.user?.role === 'exhibitor' && req.query.scope === 'mine') {
      filter.exhibitor = req.user._id;
    } else if (!req.user || req.user.role === 'attendee') {
      filter.status = 'approved';
    } else if (status && status !== 'all') {
      filter.status = status;
    }

    if (expoId) filter.expo = expoId;
    if (category && category !== 'all') filter.category = category;
    if (search) {
      filter.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { productsServices: { $regex: search, $options: 'i' } },
      ];
    }

    const applications = await ExhibitorApplication.find(filter)
      .populate('expo', 'title location startDate endDate')
      .populate('exhibitor', 'name email organization')
      .populate('preferredBooth', 'boothNumber zone size status')
      .populate('assignedBooth', 'boothNumber zone size status')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    next(err);
  }
};

exports.updateApplicationProfile = async (req, res, next) => {
  try {
    const application = await ExhibitorApplication.findById(req.params.id);
    if (!application) throw new AppError('Exhibitor application not found.', 404);

    if (req.user.role !== 'admin' && application.exhibitor.toString() !== req.user._id.toString()) {
      throw new AppError('You do not have permission to edit this exhibitor profile.', 403);
    }

    const fields = [
      'companyName',
      'category',
      'description',
      'productsServices',
      'logoUrl',
      'website',
      'contactEmail',
      'contactPhone',
      'documents',
      'staffMembers',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        if (f === 'productsServices' && typeof req.body[f] === 'string') {
          application[f] = req.body[f].split(',').map((s) => s.trim()).filter(Boolean);
        } else {
          application[f] = req.body[f];
        }
      }
    }

    await application.save();
    res.json({ success: true, application });
  } catch (err) {
    next(err);
  }
};

exports.reviewApplication = async (req, res, next) => {
  try {
    const { status, assignedBoothId, reviewNotes } = req.body;
    const application = await ExhibitorApplication.findById(req.params.id);
    if (!application) throw new AppError('Exhibitor application not found.', 404);

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      throw new AppError('Invalid review status.', 400);
    }

    application.status = status;
    if (reviewNotes !== undefined) application.reviewNotes = reviewNotes;

    if (status === 'approved') {
      const targetBoothId = assignedBoothId || application.preferredBooth;
      if (targetBoothId) {
        const booth = await Booth.findById(targetBoothId);
        if (booth && (booth.status === 'available' || booth.exhibitor?.toString() === application.exhibitor.toString())) {
          await Booth.updateMany(
            { expo: application.expo, exhibitor: application.exhibitor, _id: { $ne: booth._id } },
            { $set: { status: 'available', exhibitor: null, application: null } }
          );
          booth.status = 'occupied';
          booth.exhibitor = application.exhibitor;
          booth.application = application._id;
          await booth.save();
          application.assignedBooth = booth._id;
        }
      }
    } else if (status === 'rejected' && application.assignedBooth) {
      await Booth.findByIdAndUpdate(application.assignedBooth, {
        status: 'available',
        exhibitor: null,
        application: null,
      });
      application.assignedBooth = null;
    }

    await application.save();

    const populated = await ExhibitorApplication.findById(application._id)
      .populate('expo', 'title')
      .populate('exhibitor', 'name email')
      .populate('assignedBooth', 'boothNumber zone size status');

    const notification = await Notification.create({
      user: application.exhibitor,
      expo: application.expo,
      title: `Exhibitor Application ${status.toUpperCase()}`,
      message: `Your application for ${application.companyName} was marked ${status}.${reviewNotes ? ` Note: ${reviewNotes}` : ''}`,
      type: 'application',
    });

    emitExpoUpdate(application.expo.toString(), 'application:reviewed', { application: populated });
    emitUserNotification(application.exhibitor, notification);

    res.json({ success: true, application: populated });
  } catch (err) {
    next(err);
  }
};

exports.incrementExhibitorView = async (req, res, next) => {
  try {
    const app = await ExhibitorApplication.findByIdAndUpdate(
      req.params.id,
      { $inc: { profileViews: 1 } },
      { new: true }
    );
    if (!app) throw new AppError('Exhibitor not found.', 404);
    res.json({ success: true, profileViews: app.profileViews });
  } catch (err) {
    next(err);
  }
};
