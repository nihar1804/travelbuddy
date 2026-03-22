const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/trips',   require('./routes/trips'));
app.use('/api/budget',  require('./routes/budget'));
app.use('/api/booking', require('./routes/booking'));
app.use('/api/explore', require('./routes/explore'));
app.use('/api/hotels',  require('./routes/hotels'));

// Health check — also reports DB status
app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const states  = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.json({
    status: 'ok',
    message: 'Travel Buddy API is running',
    db: states[dbState] || 'unknown',
    dbReady: dbState === 1,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

// ── MongoDB Connection ─────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('❌  MONGO_URI is not set in .env — please add it!');
  console.error('   Example: MONGO_URI=mongodb://127.0.0.1:27017/travelbuddy');
} else {
  mongoose.connect(MONGO_URI, {
    serverSelectionTimeoutMS: 5000,   // fail fast — don't buffer for 10s
    socketTimeoutMS: 45000,
    connectTimeoutMS: 10000,
    maxPoolSize: 10,
  })
    .then(() => console.log(`✅ MongoDB connected → ${MONGO_URI}`))
    .catch(err => {
      console.error('❌ MongoDB connection failed:', err.message);
      console.error('');
      console.error('  ╔══════════════════════════════════════════════════════╗');
      console.error('  ║  HOW TO FIX:                                         ║');
      console.error('  ║  Option 1 — Local MongoDB:                           ║');
      console.error('  ║    • Install MongoDB: https://www.mongodb.com/try/   ║');
      console.error('  ║    • Run: net start MongoDB (Windows)                ║');
      console.error('  ║                                                      ║');
      console.error('  ║  Option 2 — MongoDB Atlas (Cloud, FREE):             ║');
      console.error('  ║    • Go to https://mongodb.com/atlas                 ║');
      console.error('  ║    • Create free cluster → get connection string      ║');
      console.error('  ║    • Paste in backend/.env as MONGO_URI=             ║');
      console.error('  ╚══════════════════════════════════════════════════════╝');
    });
}

// Mongoose: disable buffering so we get immediate errors instead of timeout
mongoose.set('bufferCommands', false);

// ── Start server ───────────────────────────────────────────────────────────
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
