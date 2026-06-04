const Registration = require('../models/Registration');
const Event = require('../models/Event');

// ─── POST /api/registrations ──────────────────────────────────────────────────
// "Confirm Registration" button on registration.html
exports.createRegistration = async (req, res, next) => {
  try {
    const { eventId, fullName, classYear, rollNo, stream, email } = req.body;

    // ── Validate required fields ──────────────────────────────────────────────
    if (!fullName || !classYear || !rollNo || !stream) {
      return res.status(400).json({
        success: false,
        message: 'fullName, classYear, rollNo and stream are all required.',
      });
    }

    const registrationData = { fullName, classYear, rollNo, stream, email };

    // ── If a valid eventId was provided, link it and check capacity ───────────
    if (eventId && eventId.trim() !== '') {
      const event = await Event.findById(eventId).catch(() => null);

      if (!event) {
        return res.status(404).json({ success: false, message: 'Event not found' });
      }

      if (event.isFull) {
        const reg = await Registration.create({
          ...registrationData, event: eventId, status: 'Waitlisted',
        });
        return res.status(201).json({
          success: true,
          message: 'Event is full – you have been added to the waitlist.',
          data: reg,
        });
      }

      registrationData.event = eventId;
      // Increment event counter
      await Event.findByIdAndUpdate(eventId, { $inc: { registrationCount: 1 } });
    }

    // ── Save registration ─────────────────────────────────────────────────────
    const registration = await Registration.create(registrationData);
    res.status(201).json({ success: true, data: registration });

  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You are already registered for this event.',
      });
    }
    next(err);
  }
};

// ─── GET /api/registrations ───────────────────────────────────────────────────
// registration.html "My Registrations" – filtered by rollNo query param
exports.getAllRegistrations = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.rollNo) filter.rollNo = req.query.rollNo;
    if (req.query.event)  filter.event  = req.query.event;

    const regs = await Registration.find(filter)
      .populate('event', 'title date startTime venue category status')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: regs.length, data: regs });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/registrations/:id ───────────────────────────────────────────────
exports.getRegistrationById = async (req, res, next) => {
  try {
    const reg = await Registration.findById(req.params.id).populate('event');
    if (!reg) return res.status(404).json({ success: false, message: 'Registration not found' });
    res.json({ success: true, data: reg });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/registrations/:id ───────────────────────────────────────────
// Cancel / withdraw registration
exports.cancelRegistration = async (req, res, next) => {
  try {
    const reg = await Registration.findByIdAndDelete(req.params.id);
    if (!reg) return res.status(404).json({ success: false, message: 'Registration not found' });

    // Decrement event counter
    await Event.findByIdAndUpdate(reg.event, { $inc: { registrationCount: -1 } });

    res.json({ success: true, message: 'Registration cancelled' });
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /api/registrations/:id/attend ─────────────────────────────────────
// Mark attendance – useful for the 92% Engagement Rate metric on event.html
exports.markAttendance = async (req, res, next) => {
  try {
    const reg = await Registration.findByIdAndUpdate(
      req.params.id,
      { attended: true },
      { new: true }
    );
    if (!reg) return res.status(404).json({ success: false, message: 'Registration not found' });
    res.json({ success: true, data: reg });
  } catch (err) {
    next(err);
  }
};
