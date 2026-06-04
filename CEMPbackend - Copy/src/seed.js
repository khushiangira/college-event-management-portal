/**
 * SEED SCRIPT
 * ─────────────────────────────────────────────────────────────────────────────
 * Run this ONCE to create default accounts so you can log in right away.
 *
 * Usage (from the CEMPbackend folder):
 *   node src/seed.js
 *
 * It is safe to run multiple times — it skips accounts that already exist.
 */

const mongoose = require('mongoose');
const dotenv   = require('dotenv');
dotenv.config();

// Models auto-register on require
const Student = require('./models/Student');
const Teacher = require('./models/Teacher');

const TEACHER_ACCOUNTS = [
  {
    employeeId: 'FAC001',
    fullName:   'Dr. Aris Thorne',
    department: 'Computer Science',
    email:      'aris.thorne@campus.edu',
    role:       'admin',       // admin can do everything
    password:   'teacher123',  // ← change this after first login!
  },
  {
    employeeId: 'FAC002',
    fullName:   'Prof. Maya Reeves',
    department: 'Engineering',
    email:      'maya.reeves@campus.edu',
    role:       'teacher',
    password:   'teacher123',
  },
];

const STUDENT_ACCOUNTS = [
  {
    rollNo:    '1231068067',
    fullName:  'Khushi Angira',
    classYear: 'BCA-III',
    stream:    'Science',
    email:     'khushi@campus.edu',
    password:  'student123',   // ← change this after first login!
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅  Connected to MongoDB\n');

    // ── Seed teachers ────────────────────────────────────────────────────────
    console.log('📋  Seeding teacher accounts…');
    for (const data of TEACHER_ACCOUNTS) {
      const exists = await Teacher.findOne({ employeeId: data.employeeId });
      if (exists) {
        console.log(`   ⏭  Teacher ${data.employeeId} already exists — skipped`);
      } else {
        await Teacher.create(data);   // pre('save') hook hashes the password
        console.log(`   ✅  Created teacher: ${data.fullName} (ID: ${data.employeeId})`);
      }
    }

    // ── Seed students ────────────────────────────────────────────────────────
    console.log('\n📋  Seeding student accounts…');
    for (const data of STUDENT_ACCOUNTS) {
      const exists = await Student.findOne({ rollNo: data.rollNo });
      if (exists) {
        console.log(`   ⏭  Student ${data.rollNo} already exists — skipped`);
      } else {
        await Student.create(data);
        console.log(`   ✅  Created student: ${data.fullName} (Roll: ${data.rollNo})`);
      }
    }

    console.log('\n─────────────────────────────────────────────');
    console.log('🎉  Seed complete! Use these to log in:\n');
    console.log('  TEACHER LOGIN  →  http://localhost:3000/login-teacher.html');
    console.log('  Employee ID  : FAC001');
    console.log('  Password     : teacher123\n');
    console.log('  STUDENT LOGIN  →  http://localhost:3000/login-student.html');
    console.log('  Roll Number  : 1231068067');
    console.log('  Password     : student123');
    console.log('─────────────────────────────────────────────\n');

  } catch (err) {
    console.error('❌  Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
