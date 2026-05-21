const express = require('express');
const cors    = require('cors');
const path    = require('path');
require('dotenv').config();

const authRoutes     = require('./routes/auth');
const resourceRoutes = require('./routes/resources');
const bookingRoutes  = require('./routes/bookings');
const { initDB }     = require('./db/database');

const app  = express();
const PORT = process.env.PORT || 3000;

/* ──────────────────────────────────────────────
   Middleware
────────────────────────────────────────────── */
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/* ──────────────────────────────────────────────
   API Routes
────────────────────────────────────────────── */
app.use('/api/auth',      authRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/bookings',  bookingRoutes);

/* ──────────────────────────────────────────────
   Health check
────────────────────────────────────────────── */
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

/* ──────────────────────────────────────────────
   Catch-all → frontend SPA
────────────────────────────────────────────── */
app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/* ──────────────────────────────────────────────
   Start
────────────────────────────────────────────── */
initDB();
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
});
