const Booth = require('../models/Booth');
const ExhibitorApplication = require('../models/ExhibitorApplication');
const Notification = require('../models/Notification');
const { AppError } = require('../middleware/errorHandler');
const { emitExpoUpdate, emitUserNotification } = require('../utils/socket');

exports.getBoothsByExpo = async (req, res, next) => {
  try {
    const booths = await Booth.find({ expo: req.params.expoId })
      .populate('exhibitor', 'name email organization')
      .populate('application', 'companyName category productsServices logoUrl website')
      .sort({ row: 1, col: 1 });

    res.json({ success: true, count: booths.length, booths });
  } catch (err) {
    next(err);
  }
};

exports.updateBooth = async (req, res, next) => {
  try {
    const { size, price, status, zone, amenities, exhibitor } = req.body;
    const booth = await Booth.findById(req.params.id);
    if (!booth) throw new AppError('Booth not found.', 404);

    if (size !== undefined) booth.size = size;
    if (price !== undefined) booth.price = price;
    if (zone !== undefined) booth.zone = zone;
    if (amenities !== undefined) booth.amenities = amenities;
    if (status !== undefined) {
      booth.status = status;
      if (status === 'available') {
        booth.exhibitor = null;
        booth.application = null;
      }
    }
    if (exhibitor !== undefined) {
      booth.exhibitor = exhibitor || null;
    }

    await booth.save();
    const populated = await Booth.findById(booth._id)
      .populate('exhibitor', 'name email organization')
      .populate('application', 'companyName category');

    emitExpoUpdate(booth.expo.toString(), 'booth:updated', { booth: populated });
    res.json({ success: true, booth: populated });
  } catch (err) {
    next(err);
  }
};

exports.reserveBooth = async (req, res, next) => {
  try {
    const booth = await Booth.findById(req.params.id);
    if (!booth) throw new AppError('Booth not found.', 404);

    const application = await ExhibitorApplication.findOne({
      expo: booth.expo,
      exhibitor: req.user._id,
    });

    if (!application) {
      throw new AppError('Please submit an exhibitor application for this expo before reserving a booth.', 400);
    }
    if (application.status === 'rejected') {
      throw new AppError('Cannot reserve a booth with a rejected application.', 403);
    }
    if (booth.status !== 'available') {
      throw new AppError(`Booth ${booth.boothNumber} is currently ${booth.status}.`, 409);
    }

    // Release any previous booth held by this exhibitor in the same expo
    await Booth.updateMany(
      { expo: booth.expo, exhibitor: req.user._id, _id: { $ne: booth._id } },
      { $set: { status: 'available', exhibitor: null, application: null } }
    );

    booth.status = application.status === 'approved' ? 'occupied' : 'reserved';
    booth.exhibitor = req.user._id;
    booth.application = application._id;
    await booth.save();

    application.preferredBooth = booth._id;
    if (application.status === 'approved') {
      application.assignedBooth = booth._id;
    }
    await application.save();

    const populated = await Booth.findById(booth._id)
      .populate('exhibitor', 'name email organization')
      .populate('application', 'companyName category');

    const notification = await Notification.create({
      user: req.user._id,
      expo: booth.expo,
      title: `Booth ${booth.boothNumber} Reserved`,
      message: `Booth ${booth.boothNumber} (${booth.zone}) has been linked to ${application.companyName}.`,
      type: 'booth',
    });

    emitExpoUpdate(booth.expo.toString(), 'booth:updated', { booth: populated });
    emitUserNotification(req.user._id, notification);

    res.json({
      success: true,
      message: `Booth ${booth.boothNumber} ${booth.status} successfully.`,
      booth: populated,
    });
  } catch (err) {
    next(err);
  }
};

exports.recordBoothVisit = async (req, res, next) => {
  try {
    const booth = await Booth.findByIdAndUpdate(
      req.params.id,
      { $inc: { visitCount: 1 } },
      { new: true }
    );
    if (!booth) throw new AppError('Booth not found.', 404);
    res.json({ success: true, visitCount: booth.visitCount });
  } catch (err) {
    next(err);
  }
};
