const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');
const dotenv  = require('dotenv');
const path    = require('path');
const connectDB = require('../config/db');

dotenv.config();

const app = express();

// ─── Connect Database ─────────────────────────────────────────────────────────
connectDB();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// Parse cookies so auth middleware can read the JWT cookie
try {
  const cookieParser = require('cookie-parser');
  app.use(cookieParser());
} catch {
  // cookie-parser optional — auth still works via Bearer header
  console.warn('⚠️  cookie-parser not installed. Run: npm install cookie-parser');
}

// ─── Serve HTML files from the "public" folder ───────────────────────────────
app.use(express.static(path.join(__dirname, '..', 'public')));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',          require('./routes/authroutes'));
app.use('/api/events',        require('../routes/events'));
app.use('/api/registrations', require('../routes/registrations'));
app.use('/api/dashboard',     require('../routes/dashboard'));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) =>
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
);

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`\n🚀  Open this in your browser --> http://localhost:${PORT}\n`)
);
