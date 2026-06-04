const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

/**
 * STUDENT SCHEMA
 * Fields match registration.html: rollNo, fullName, classYear, stream
 * Plus password for login.
 */
const studentSchema = new mongoose.Schema(
  {
    rollNo: {
      type:     String,
      required: [true, 'Roll number is required'],
      unique:   true,
      trim:     true,
    },
    fullName: {
      type:     String,
      required: [true, 'Full name is required'],
      trim:     true,
    },
    classYear: {
      type:  String,
      trim:  true,
      default: '',
    },
    stream: {
      type: String,
      enum: ['Engineering', 'Arts', 'Science', 'Design', 'Other', ''],
      default: '',
    },
    email: {
      type:      String,
      trim:      true,
      lowercase: true,
      default:   '',
    },
    // Password is stored hashed — never plain text
    password: {
      type:     String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select:   false,   // never returned in queries by default
    },
  },
  { timestamps: true }
);

// ── Hash password before saving ──────────────────────────────────────────────
studentSchema.pre('save', async function (next) {
  // Only hash if password was changed (or is new)
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Method to check password at login ────────────────────────────────────────
studentSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.models.Student || mongoose.model('Student', studentSchema);
