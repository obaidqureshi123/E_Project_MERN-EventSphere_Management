const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const Session = require('../models/Session');
const ExhibitorApplication = require('../models/ExhibitorApplication');
const Registration = require('../models/Registration');
const { AppError } = require('../middleware/errorHandler');
const { emitExpoUpdate } = require('../utils/socket');

const generateBoothGrid = async (expoId, rows = 4, cols = 6) => {
  const zones = ['North Pavilion', 'Central Atrium', 'East Tech Wing', 'South Showcase'];
  const sizes = ['Island 6x6m', 'Corner 4x4m', 'Standard 3x3m', 'Startup Pod'];
  const prices = { 'Island 6x6m': 3200, 'Corner 4x4m': 2000, 'Standard 3x3m': 1200, 'Startup Pod': 750 };
  const booths = [];

  for (let r = 1; r <= rows; r++) {
    const rowLetter = String.fromCharCode(64 + r);
    for (let c = 1; c <= cols; c++) {
      let size = 'Standard 3x3m';
      if (r === 1 && (c === 1 || c === cols)) size = 'Island 6x6m';
      else if (c === 1 || c === cols) size = 'Corner 4x4m';
      else if (r === rows) size = 'Startup Pod';

      booths.push({
        expo: expoId,
        boothNumber: `${rowLetter}${c}`,
        zone: zones[(r - 1) % zones.length],
        row: r,
        col: c,
        size,
        price: prices[size],
        amenities: ['Power Outlet 16A', 'High-Speed Wi-Fi', '2 Exhibitor Badges'],
        status: 'available',
      });
    }
  }
  return Booth.insertMany(booths);
};

exports.getExpos = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { theme: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const expos = await Expo.find(filter)
      .populate('organizer', 'name email organization')
      .sort({ startDate: 1 })
      .lean();

    const expoIds = expos.map((e) => e._id);
    const [boothCounts, sessionCounts, regCounts, appCounts] = await Promise.all([
      Booth.aggregate([
        { $match: { expo: { $in: expoIds } } },
        { $group: { _id: '$expo', total: { $sum: 1 }, available: { $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] } } } },
      ]),
      Session.aggregate([{ $match: { expo: { $in: expoIds } } }, { $group: { _id: '$expo', count: { $sum: 1 } } }]),
      Registration.aggregate([{ $match: { expo: { $in: expoIds }, status: { $ne: 'cancelled' } } }, { $group: { _id: '$expo', count: { $sum: 1 } } }]),
      ExhibitorApplication.aggregate([{ $match: { expo: { $in: expoIds }, status: 'approved' } }, { $group: { _id: '$expo', count: { $sum: 1 } } }]),
    ]);

    const mapById = (arr) => Object.fromEntries(arr.map((i) => [i._id.toString(), i]));
    const boothMap = mapById(boothCounts);
    const sessionMap = mapById(sessionCounts);
    const regMap = mapById(regCounts);
    const appMap = mapById(appCounts);

    const enriched = expos.map((expo) => {
      const id = expo._id.toString();
      return {
        ...expo,
        stats: {
          totalBooths: boothMap[id]?.total || 0,
          availableBooths: boothMap[id]?.available || 0,
          sessions: sessionMap[id]?.count || 0,
          attendees: regMap[id]?.count || 0,
          exhibitors: appMap[id]?.count || 0,
        },
      };
    });

    res.json({ success: true, count: enriched.length, expos: enriched });
  } catch (err) {
    next(err);
  }
};

exports.getExpoById = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id).populate('organizer', 'name email organization');
    if (!expo) throw new AppError('Expo event not found.', 404);

    const [booths, sessions, exhibitors] = await Promise.all([
      Booth.find({ expo: expo._id })
        .populate('exhibitor', 'name email organization')
        .sort({ row: 1, col: 1 }),
      Session.find({ expo: expo._id }).sort({ startTime: 1 }),
      ExhibitorApplication.find({ expo: expo._id, status: 'approved' })
        .populate('exhibitor', 'name email organization')
        .populate('assignedBooth', 'boothNumber zone size')
        .sort({ companyName: 1 }),
    ]);

    res.json({
      success: true,
      expo,
      booths,
      sessions,
      exhibitors,
    });
  } catch (err) {
    next(err);
  }
};

exports.createExpo = async (req, res, next) => {
  try {
    const { title, theme, location, venueHall, description, startDate, endDate, status, floorPlan, capacity } = req.body;
    if (new Date(endDate) < new Date(startDate)) {
      throw new AppError('Expo end date must be after start date.', 400);
    }

    const rows = Number(floorPlan?.rows) || 4;
    const cols = Number(floorPlan?.cols) || 6;

    const expo = await Expo.create({
      title,
      theme,
      location,
      venueHall: venueHall || 'Main Exhibition Hall',
      description,
      startDate,
      endDate,
      status: status || 'published',
      floorPlan: {
        rows,
        cols,
        notes: floorPlan?.notes || 'Standard modular hall layout with central aisle.',
      },
      capacity: Number(capacity) || 1500,
      organizer: req.user._id,
    });

    const booths = await generateBoothGrid(expo._id, rows, cols);
    emitExpoUpdate(expo._id.toString(), 'expo:updated', { action: 'created', expo });

    res.status(201).json({
      success: true,
      message: `Expo created with ${booths.length} modular floor-plan booths.`,
      expo,
      boothsCount: booths.length,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateExpo = async (req, res, next) => {
  try {
    const expo = await Expo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!expo) throw new AppError('Expo event not found.', 404);

    emitExpoUpdate(expo._id.toString(), 'expo:updated', { action: 'updated', expo });
    res.json({ success: true, expo });
  } catch (err) {
    next(err);
  }
};

exports.deleteExpo = async (req, res, next) => {
  try {
    const expo = await Expo.findById(req.params.id);
    if (!expo) throw new AppError('Expo event not found.', 404);

    await Promise.all([
      Booth.deleteMany({ expo: expo._id }),
      Session.deleteMany({ expo: expo._id }),
      ExhibitorApplication.deleteMany({ expo: expo._id }),
      Registration.deleteMany({ expo: expo._id }),
      expo.deleteOne(),
    ]);

    emitExpoUpdate(req.params.id, 'expo:updated', { action: 'deleted', expoId: req.params.id });
    res.json({ success: true, message: 'Expo and associated resources removed.' });
  } catch (err) {
    next(err);
  }
};
