const jwt     = require('jsonwebtoken');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');

// ── Helper: sign a JWT and send response ─────────────────────────────────────
function sendToken(res, id, role, name) {
  const token = jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  // Send token in an httpOnly cookie (more secure than localStorage)
  res.cookie('token', token, {
    httpOnly: true,
    maxAge:   7 * 24 * 60 * 60 * 1000,   // 7 days in ms
    sameSite: 'lax',
  });

  res.json({
    success: true,
    token,          // also return in body for easy client use
    user: { id, role, name },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// STUDENT ROUTES
// ─────────────────────────────────────────────────────────────────────────────

// POST /api/auth/student/register
// Called when a student creates an account for the first time
exports.studentRegister = async (req, res, next) => {
  try {
    const { rollNo, fullName, classYear, stream, email, password } = req.body;

    if (!rollNo || !fullName || !password) {
      return res.status(400).json({
        success: false,
        message: 'Roll number, full name and password are required.',
      });
    }

    // Check if roll number already used
    const existing = await Student.findOne({ rollNo });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this roll number already exists.',
      });
    }

    const student = await Student.create({
      rollNo, fullName, classYear, stream, email, password,
    });

    sendToken(res, student._id, 'student', student.fullName);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/student/login
// Called by login-student.html "Sign In" button
exports.studentLogin = async (req, res, next) => {
  try {
    const { rollNo, password } = req.body;

    if (!rollNo || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your roll number and password.',
      });
    }

    // select('+password') overrides the select:false on the schema
    const student = await Student.findOne({ rollNo }).select('+password');
    if (!student) {
      return res.status(401).json({
        success: false,
        message: 'No account found with this roll number.',
      });
    }

    const isMatch = await student.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password. Please try again.',
      });
    }

    sendToken(res, student._id, 'student', student.fullName);
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// TEACHER ROUTES
// ─────────────────────────────────────────────────────────────────────────────

// POST /api/auth/teacher/login
// Called by login-teacher.html "Access Dashboard" button
exports.teacherLogin = async (req, res, next) => {
  try {
    const { employeeId, password } = req.body;

    if (!employeeId || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your employee ID and password.',
      });
    }

    const teacher = await Teacher.findOne({ employeeId }).select('+password');
    if (!teacher) {
      return res.status(401).json({
        success: false,
        message: 'No faculty account found with this employee ID.',
      });
    }

    const isMatch = await teacher.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password. Please try again.',
      });
    }

    sendToken(res, teacher._id, teacher.role, teacher.fullName);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/teacher/register
// Only used internally / by admins to create new teacher accounts
exports.teacherRegister = async (req, res, next) => {
  try {
    const { employeeId, fullName, department, email, role, password } = req.body;

    if (!employeeId || !fullName || !password) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID, full name and password are required.',
      });
    }

    const existing = await Teacher.findOne({ employeeId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A faculty account with this employee ID already exists.',
      });
    }

    const teacher = await Teacher.create({
      employeeId, fullName, department, email,
      role: role || 'teacher',
      password,
    });

    sendToken(res, teacher._id, teacher.role, teacher.fullName);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
// Clears the cookie
exports.logout = (_req, res) => {
  res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
  res.json({ success: true, message: 'Logged out successfully.' });
};

// GET /api/auth/me
// Returns currently logged-in user info (used to check session on page load)
exports.getMe = async (req, res, next) => {
  try {
    // req.user is set by the protect middleware
    res.json({ success: true, user: req.user });
  } catch (err) {
    next(err);
  }
};
