const Event = require('../models/Event');
const Registration = require('../models/Registration');

// ─── GET /api/dashboard/stats ─────────────────────────────────────────────────
// Feeds the three KPI cards on event.html:
//   • Total Registrations  (1,284 / +12%)
//   • Active Events        (14 / 4 pending)
//   • Engagement Rate      (92%)
exports.getStats = async (req, res, next) => {
  try {
    const [
      totalRegistrations,
      activeEvents,
      pendingApproval,
      totalEvents,
      attendedCount,
      confirmedCount,
    ] = await Promise.all([
      Registration.countDocuments({ status: 'Confirmed' }),
      Event.countDocuments({ status: { $in: ['Upcoming', 'Live Now'] } }),
      Event.countDocuments({ status: 'Pending Approval' }),
      Event.countDocuments(),
      Registration.countDocuments({ attended: true }),
      Registration.countDocuments({ status: 'Confirmed' }),
    ]);

    const engagementRate = confirmedCount > 0
      ? Math.round((attendedCount / confirmedCount) * 100)
      : 0;

    // Revenue aggregation (Event Log table on event.html)
    const revenueAgg = await Event.aggregate([
      { $group: { _id: null, total: { $sum: '$revenue' } } },
    ]);
    const totalRevenue = revenueAgg[0]?.total ?? 0;

    res.json({
      success: true,
      data: {
        totalRegistrations,
        activeEvents,
        pendingApproval,
        totalEvents,
        engagementRate,
        totalRevenue,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/dashboard/event-log ────────────────────────────────────────────
// Feeds the "Event Log" table at the bottom of event.html
// Includes completed + recurring events with revenue
exports.getEventLog = async (req, res, next) => {
  try {
    const events = await Event.find(
      { status: { $in: ['Completed', 'Upcoming', 'Live Now'] } },
      'title category status revenue isRecurring date createdAt'
    ).sort({ date: -1 });

    res.json({ success: true, count: events.length, data: events });
  } catch (err) {
    next(err);
  }
};
