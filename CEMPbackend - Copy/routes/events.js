//const { protect, authorize } = require('C:/Users/admin/Desktop/CEMPbackend/src/middleware/auth.js');
const express  = require('express');
const router   = express.Router();
const { protect, authorize } = require('C:/Users/admin/Desktop/CEMPbackend/src/middleware/auth.js');
const upload   = require('C:/Users/admin/Desktop/CEMPbackend/src/middleware/upload.js');
const {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventRegistrations,
} = require('../controllers/eventController');

// ── Public: anyone can view events (schedule.html, home.html) ────────────────
router.get('/',    getAllEvents);
router.get('/:id', getEventById);
router.get('/:id/registrations', getEventRegistrations);

// ── Protected: teachers/admins only ──────────────────────────────────────────
// upload.single('coverImage') → reads the multipart field named "coverImage"
router.post(
  '/',
  protect,
  authorize('teacher', 'admin'),
  upload.single('coverImage'),
  createEvent
);

router.put(
  '/:id',
  protect,
  authorize('teacher', 'admin'),
  upload.single('coverImage'),
  updateEvent
);

router.delete(
  '/:id',
  protect,
  authorize('teacher', 'admin'),
  deleteEvent
);

module.exports = router;
