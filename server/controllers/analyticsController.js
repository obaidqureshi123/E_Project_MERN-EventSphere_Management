const Expo = require('../models/Expo');
const Booth = require('../models/Booth');
const ExhibitorApplication = require('../models/ExhibitorApplication');
const Session = require('../models/Session');
const Registration = require('../models/Registration');
const Feedback = require('../models/Feedback');
const { toCsv } = require('../utils/csvExport');

exports.getAnalyticsOverview = async (req, res, next) => {
  try {
    const { expoId } = req.query;
    const expoFilter = expoId ? { expo: expoId } : {};

    const [
      totalExpos,
      totalRegistrations,
      booths,
      applications,
      sessions,
      feedbackSummary,
    ] = await Promise.all([
      Expo.countDocuments(expoId ? { _id: expoId } : {}),
      Registration.countDocuments({ ...expoFilter, status: { $ne: 'cancelled' } }),
      Booth.find(expoFilter).populate('application', 'companyName category').lean(),
      ExhibitorApplication.find(expoFilter).lean(),
      Session.find(expoFilter).populate('expo', 'title').lean(),
      Feedback.aggregate([
        { $match: expoId ? { expo: require('mongoose').Types.ObjectId.createFromHexString(expoId) } : {} },
        { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
      ]),
    ]);

    const boothStats = {
      total: booths.length,
      available: booths.filter((b) => b.status === 'available').length,
      reserved: booths.filter((b) => b.status === 'reserved').length,
      occupied: booths.filter((b) => b.status === 'occupied').length,
      totalTraffic: booths.reduce((acc, b) => acc + (b.visitCount || 0), 0),
    };

    const applicationStats = {
      total: applications.length,
      pending: applications.filter((a) => a.status === 'pending').length,
      approved: applications.filter((a) => a.status === 'approved').length,
      rejected: applications.filter((a) => a.status === 'rejected').length,
    };

    const sessionPopularity = sessions
      .map((s) => ({
        id: s._id,
        title: s.title,
        expoTitle: s.expo?.title || 'Expo',
        topic: s.topic,
        bookmarks: s.bookmarkedBy?.length || 0,
        registrations: s.registeredBy?.length || 0,
        capacity: s.capacity,
      }))
      .sort((a, b) => b.bookmarks + b.registrations - (a.bookmarks + a.registrations));

    const boothTraffic = booths
      .filter((b) => b.status !== 'available' || b.visitCount > 0)
      .map((b) => ({
        id: b._id,
        boothNumber: b.boothNumber,
        zone: b.zone,
        status: b.status,
        companyName: b.application?.companyName || 'Unassigned',
        visitCount: b.visitCount || 0,
      }))
      .sort((a, b) => b.visitCount - a.visitCount)
      .slice(0, 12);

    const categoryBreakdown = Object.entries(
      applications.reduce((acc, app) => {
        const key = app.category || 'Other';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {})
    ).map(([category, count]) => ({ category, count }));

    res.json({
      success: true,
      overview: {
        totalExpos,
        totalRegistrations,
        boothStats,
        applicationStats,
        avgFeedbackRating: Number((feedbackSummary[0]?.avgRating || 0).toFixed(2)),
        feedbackCount: feedbackSummary[0]?.count || 0,
        sessionPopularity,
        boothTraffic,
        categoryBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.exportAnalyticsReport = async (req, res, next) => {
  try {
    const type = req.query.type || 'sessions';
    const format = req.query.format || 'csv';

    let rows = [];
    let columns = [];
    let filename = `eventsphere-${type}-report`;

    if (type === 'booths') {
      const booths = await Booth.find()
        .populate('expo', 'title')
        .populate('application', 'companyName category')
        .lean();
      rows = booths.map((b) => ({
        expo: b.expo?.title || '',
        boothNumber: b.boothNumber,
        zone: b.zone,
        size: b.size,
        status: b.status,
        company: b.application?.companyName || 'Available',
        visitCount: b.visitCount || 0,
        price: b.price,
      }));
      columns = [
        { key: 'expo', label: 'Expo' },
        { key: 'boothNumber', label: 'Booth' },
        { key: 'zone', label: 'Zone' },
        { key: 'size', label: 'Size' },
        { key: 'status', label: 'Status' },
        { key: 'company', label: 'Exhibitor' },
        { key: 'visitCount', label: 'Booth Visits' },
        { key: 'price', label: 'Fee (USD)' },
      ];
    } else if (type === 'attendees') {
      const regs = await Registration.find()
        .populate('expo', 'title')
        .populate('attendee', 'name email organization')
        .lean();
      rows = regs.map((r) => ({
        expo: r.expo?.title || '',
        name: r.attendee?.name || '',
        email: r.attendee?.email || '',
        organization: r.attendee?.organization || '',
        passType: r.passType,
        ticketCode: r.ticketCode,
        status: r.status,
      }));
      columns = [
        { key: 'expo', label: 'Expo' },
        { key: 'name', label: 'Attendee Name' },
        { key: 'email', label: 'Email' },
        { key: 'organization', label: 'Organization' },
        { key: 'passType', label: 'Pass Type' },
        { key: 'ticketCode', label: 'Ticket Code' },
        { key: 'status', label: 'Status' },
      ];
    } else {
      const sessions = await Session.find().populate('expo', 'title').lean();
      rows = sessions.map((s) => ({
        expo: s.expo?.title || '',
        title: s.title,
        speaker: s.speaker,
        topic: s.topic,
        location: s.location,
        bookmarks: s.bookmarkedBy?.length || 0,
        registrations: s.registeredBy?.length || 0,
        capacity: s.capacity,
      }));
      columns = [
        { key: 'expo', label: 'Expo' },
        { key: 'title', label: 'Session Title' },
        { key: 'speaker', label: 'Speaker' },
        { key: 'topic', label: 'Topic' },
        { key: 'location', label: 'Location' },
        { key: 'bookmarks', label: 'Bookmarks' },
        { key: 'registrations', label: 'Registered Seats' },
        { key: 'capacity', label: 'Capacity' },
      ];
    }

    if (format === 'json') {
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.json"`);
      return res.json({ exportedAt: new Date().toISOString(), type, count: rows.length, data: rows });
    }

    const csv = toCsv(rows, columns);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
};
