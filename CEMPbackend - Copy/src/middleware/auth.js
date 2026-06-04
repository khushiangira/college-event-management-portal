const jwt     = require('jsonwebtoken');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');

/**
 * protect  — verifies JWT from cookie or Authorization header.
 *            Attaches req.user for downstream handlers.
 */
exports.protect = async (req, res, next) => {
  let token;

  // 1. Try cookie first (set by sendToken in authController)
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }
  // 2. Fall back to Authorization: Bearer <token> header
  else if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not logged in. Please sign in to continue.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Load user from the correct collection based on role in token
    let user;
    if (decoded.role === 'student') {
      user = await Student.findById(decoded.id);
    } else {
      // teacher or admin
      user = await Teacher.findById(decoded.id);
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists.',
      });
    }

    req.user = { ...user.toObject(), role: decoded.role };
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Session expired or invalid. Please sign in again.',
    });
  }
};

/**
 * authorize(...roles) — use after protect.
 * e.g. router.delete('/:id', protect, authorize('teacher','admin'), deleteEvent)
 */
exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Access denied. This action requires one of: ${roles.join(', ')}.`,
    });
  }
  next();
};

