const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

/**
 * TEACHER SCHEMA
 * Teachers log in with employeeId (from login-teacher.html).
 * Role can be 'teacher' or 'admin' for future permission levels.
 */
const teacherSchema = new mongoose.Schema(
  {
    employeeId: {
      type:     String,
      required: [true, 'Employee ID is required'],
      unique:   true,
      trim:     true,
    },
    fullName: {
      type:     String,
      required: [true, 'Full name is required'],
      trim:     true,
    },
    department: {
      type: String,
      enum: ['Architecture & Design', 'Computer Science', 'Fine Arts',
             'Social Sciences', 'Engineering', 'Other'],
      default: 'Other',
    },
    email: {
      type:      String,
      trim:      true,
      lowercase: true,
      default:   '',
    },
    // 'teacher' can manage their own events; 'admin' can manage everything
    role: {
      type:    String,
      enum:    ['teacher', 'admin'],
      default: 'teacher',
    },
    password: {
      type:      String,
      required:  [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select:    false,
    },
  },
  { timestamps: true }
);

// ── Hash password before saving ──────────────────────────────────────────────
teacherSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Method to check password at login ────────────────────────────────────────
teacherSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.models.Teacher || mongoose.model('Teacher', teacherSchema);
