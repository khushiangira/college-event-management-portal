const Event        = require('../models/Event');
const Registration = require('../models/Registration');

// ─── GET /api/events ──────────────────────────────────────────────────────────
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
  } catch (err) { next(err); }
};

// ─── GET /api/events/:id ──────────────────────────────────────────────────────
exports.getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: event });
  } catch (err) { next(err); }
};

// ─── POST /api/events ─────────────────────────────────────────────────────────
// Called by configure.html "Save Event".
// Accepts multipart/form-data so an image file can be included.
exports.createEvent = async (req, res, next) => {
  try {
    const {
      title, description, date, startTime,
      department, category, venueName, venueBlock,
      capacity, tags, isRecurring,
    } = req.body;

    if (!title || !date || !startTime) {
      return res.status(400).json({
        success: false,
        message: 'Title, date and start time are required.',
      });
    }

    // If multer saved a file, build a public URL for it
    const coverImage = req.file
      ? '/uploads/' + req.file.filename
      : (req.body.coverImage || '');

    const event = await Event.create({
      title,
      description,
      date,
      startTime,
      department:  department  || 'Other',
      category:    category    || 'Academic',
      venue: {
        name:  venueName  || '',
        block: venueBlock || '',
      },
      coverImage,
      capacity:    capacity    ? Number(capacity) : 100,
      tags:        tags        ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      isRecurring: isRecurring === 'true',
      // createdBy comes from the auth middleware via req.user
      createdBy: req.user ? (req.user.fullName || req.user.name) : 'Unknown',
      status: 'Upcoming',
    });

    res.status(201).json({ success: true, data: event });
  } catch (err) { next(err); }
};

// ─── PUT /api/events/:id ──────────────────────────────────────────────────────
exports.updateEvent = async (req, res, next) => {
  try {
    const updates = { ...req.body };

    // Rebuild venue object from flat fields if sent that way
    if (req.body.venueName !== undefined) {
      updates.venue = {
        name:  req.body.venueName  || '',
        block: req.body.venueBlock || '',
      };
      delete updates.venueName;
      delete updates.venueBlock;
    }

    // New image uploaded?
    //if (req.file) updates.coverImage = '/uploads/' + req.file.filename;
    if (req.file) {
    // This ensures we save the path relative to the 'public' folder
    updates.coverImage = /uploads/${req.file.filename};
}

    const event = await Event.findByIdAndUpdate(req.params.id, updates, {
      new: true, runValidators: true,
    });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: event });
  } catch (err) { next(err); }
};

// ─── DELETE /api/events/:id ───────────────────────────────────────────────────
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    await Registration.deleteMany({ event: req.params.id });
    res.json({ success: true, message: 'Event deleted successfully.' });
  } catch (err) { next(err); }
};

// ─── GET /api/events/:id/registrations ───────────────────────────────────────
exports.getEventRegistrations = async (req, res, next) => {
  try {
    const regs = await Registration.find({ event: req.params.id }).sort({ createdAt: -1 });
    res.json({ success: true, count: regs.length, data: regs });
  } catch (err) { next(err); }
};
