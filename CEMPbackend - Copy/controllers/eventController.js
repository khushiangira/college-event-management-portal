const Event = require('../models/Event');
const Registration = require('../models/Registration');

// ─── GET /api/events ──────────────────────────────────────────────────────────
// home.html "Trending Events" section + event.html "Upcoming Events" grid
exports.getAllEvents = async (req, res, next) => {
  try {
    const { status, category, department, search } = req.query;

    const filter = {};
    if (status)     filter.status     = status;
    if (category)   filter.category   = category;
    if (department) filter.department = department;
    if (search)     filter.title      = { $regex: search, $options: 'i' };

    const events = await Event.find(filter).sort({ date: 1 });
    res.json({ success: true, count: events.length, data: events });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/events/:id ──────────────────────────────────────────────────────
// "View Full Report" button on event.html event cards
exports.getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/events ─────────────────────────────────────────────────────────
// "Save Event" button on configure.html
// Also triggered by "Create Event" CTA in home.html / event.html sidebar
exports.createEvent = async (req, res, next) => {
  try {
    const {
      title, description, date, startTime,
      department, category, venue,
      coverImage, capacity, tags, isRecurring, createdBy,
    } = req.body;

    const event = await Event.create({
      title, description, date, startTime,
      department, category, venue,
      coverImage, capacity, tags, isRecurring, createdBy,
    });

    res.status(201).json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/events/:id ──────────────────────────────────────────────────────
// "Edit" (pencil icon) button on event.html cards → opens configure.html in edit mode
exports.updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/events/:id ───────────────────────────────────────────────────
// Red trash icon on event.html cards + "Delete Draft" on configure.html
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    // Also remove linked registrations to avoid orphan documents
    await Registration.deleteMany({ event: req.params.id });

    res.json({ success: true, message: 'Event and associated registrations deleted' });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/events/:id/registrations ───────────────────────────────────────
// "View Full Report" – lists all students registered for an event
exports.getEventRegistrations = async (req, res, next) => {
  try {
    const regs = await Registration.find({ event: req.params.id }).sort({ createdAt: -1 });
    res.json({ success: true, count: regs.length, data: regs });
  } catch (err) {
    next(err);
  }
};
