const { protect } = require("C:/Users/admin/Desktop/CEMPbackend/src/middleware/auth.js");
const express = require('express');
const router  = express.Router();
const {
  studentRegister,
  studentLogin,
  teacherLogin,
  teacherRegister,
  logout,
  getMe,
} = require('../controllers/authController');

// ── Student ──────────────────────────────────────────────────────────────────
// login-student.html "Sign In" button hits this
router.post('/student/login',    studentLogin);

// Optional: student self-registration (if you want students to sign up)
router.post('/student/register', studentRegister);

// ── Teacher ──────────────────────────────────────────────────────────────────
// login-teacher.html "Access Dashboard" button hits this
router.post('/teacher/login',    teacherLogin);

// Create new teacher accounts (run once per teacher, or via seed script)
router.post('/teacher/register', teacherRegister);

// ── Shared ───────────────────────────────────────────────────────────────────
router.post('/logout', logout);
router.get('/me', protect, getMe);   // check who is logged in

module.exports = router;
