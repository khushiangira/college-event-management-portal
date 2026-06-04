const mongoose = require('mongoose');

/**
 * EVENT SCHEMA
 * ─────────────────────────────────────────────────────────────────────────────
 * Sourced from configure.html form fields:
 *   - Event Title, Description, Date, Start Time, Department (Category)
 *   - Venue / Location Name, Cover Image URL
 * Plus enrichment fields inferred from event.html cards and home.html hero:
 *   - status, capacity, registrationCount, tags, revenue
 */
const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },

    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
    },

    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },

    startTime: {
      type: String,          // "14:00" – kept as string to match <input type="time">
      required: [true, 'Start time is required'],
    },

    department: {
      type: String,
      enum: ['Architecture & Design', 'Computer Science', 'Fine Arts',
             'Social Sciences', 'Engineering', 'Other'],
      default: 'Other',
    },

    // Sourced from event.html category badges: Workshop / Social / Academic / Technical
    category: {
      type: String,
      enum: ['Workshop', 'Social', 'Academic', 'Technical', 'Cultural', 'Sports'],
      default: 'Academic',
    },

    venue: {
      name: { type: String, trim: true },          // "The Nebula Commons - West Wing"
      block: { type: String, trim: true },          // "Main Campus Block A"
    },

    coverImage: {
      type: String,          // URL / file path after upload
      default: '',
    },

    capacity: {
      type: Number,
      min: [1, 'Capacity must be at least 1'],
      default: 100,
    },

    // Derived counter – incremented by registration controller
    registrationCount: {
      type: Number,
      default: 0,
    },

    // "Live Now" / "Upcoming" / "Completed" / "Cancelled" / "Pending Approval"
    status: {
      type: String,
      enum: ['Pending Approval', 'Upcoming', 'Live Now', 'Completed', 'Cancelled'],
      default: 'Pending Approval',
    },

    // Revenue field visible in event.html Event Log table
    revenue: {
      type: Number,
      default: 0,
    },

    // "High Priority" tag visible on home.html hero card
    tags: [{ type: String, trim: true }],

    isRecurring: {
      type: Boolean,
      default: false,
    },

    createdBy: {
      type: String,          // faculty/admin name – placeholder until auth is added
      trim: true,
    },
  },
  { timestamps: true }
);

// Virtual: spots remaining
eventSchema.virtual('spotsRemaining').get(function () {
  return Math.max(0, this.capacity - this.registrationCount);
});

// Virtual: is full
eventSchema.virtual('isFull').get(function () {
  return this.registrationCount >= this.capacity;
});

eventSchema.set('toJSON', { virtuals: true });

// Guard against OverwriteModelError
module.exports = mongoose.models.Event || mongoose.model('Event', eventSchema);
