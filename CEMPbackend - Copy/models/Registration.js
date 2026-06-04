const mongoose = require('mongoose');

/**
 * REGISTRATION SCHEMA
 * ─────────────────────────────────────────────────────────────────────────────
 * Sourced from registration.html form fields:
 *   - Target Event (dropdown), Full Name, Class/Year, Roll No, Academic Stream
 */
const registrationSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: false,   // optional until events are created via configure.html
    },

    // ── Student Details (from registration.html) ───────────────────────────
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },

    // Class / Year field  e.g. "BCA-III"
    classYear: {
      type: String,
      required: [true, 'Class / Year is required'],
      trim: true,
    },

    rollNo: {
      type: String,
      required: [true, 'Roll number is required'],
      trim: true,
    },

    // Radio button group from registration.html
    stream: {
      type: String,
      enum: ['Engineering', 'Arts', 'Science', 'Design', 'Other'],
      required: [true, 'Academic stream is required'],
    },

    // Optional contact info (useful for notifications – not in current form
    // but trivial to add without breaking anything)
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },

    // Confirmation status
    status: {
      type: String,
      enum: ['Confirmed', 'Waitlisted', 'Cancelled'],
      default: 'Confirmed',
    },

    // Attendance tracking (useful for event.html analytics)
    attended: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Prevent a student from registering for the same event twice.
// sparse:true means rows where event=null are excluded from the unique check.
registrationSchema.index({ event: 1, rollNo: 1 }, { unique: true, sparse: true });

// Guard against OverwriteModelError when Node reloads this file
module.exports = mongoose.models.Registration || mongoose.model('Registration', registrationSchema);
