const express = require('express');
const cors = require('cors');
const pool = require('./db');
const initDatabase = require('./init-db');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const matchRoutes = require('./routes/matches');
const messageRoutes = require('./routes/messages');
const goalRoutes = require('./routes/goals');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8080',
  credentials: true,
}));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const dbResult = await pool.query('SELECT NOW()');
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: 'connected',
      dbTime: dbResult.rows[0].now,
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      error: err.message,
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/goals', goalRoutes);

// Activity log route (for home screen)
const { authMiddleware } = require('./middleware/auth');

app.get('/api/activity', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, type, description, emoji, created_at
       FROM activity_log
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 10`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Get activity error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// Stats route (for home screen)
app.get('/api/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;

    const [partners, messages, goals] = await Promise.all([
      pool.query(
        `SELECT COUNT(DISTINCT target_user_id) as count FROM matches
         WHERE user_id = $1 AND action = 'accept'`, [userId]
      ),
      pool.query(
        `SELECT COUNT(*) as count FROM messages
         WHERE sender_id = $1`, [userId]
      ),
      pool.query(
        `SELECT COUNT(*) as count FROM study_goals
         WHERE user_id = $1 AND progress >= 100`, [userId]
      ),
    ]);

    res.json({
      studyPartners: parseInt(partners.rows[0].count) || 0,
      messagesSent: parseInt(messages.rows[0].count) || 0,
      studyHours: 23, // placeholder — could be tracked via study sessions
      goalsCompleted: parseInt(goals.rows[0].count) || 0,
    });
  } catch (err) {
    console.error('Get stats error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

// Start server with DB initialization
async function start() {
  try {
    // Wait for database to be ready (retry logic for Docker)
    let retries = 10;
    while (retries > 0) {
      try {
        await pool.query('SELECT 1');
        break;
      } catch (err) {
        retries--;
        console.log(`⏳ Waiting for database... (${10 - retries}/10)`);
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }

    if (retries === 0) {
      throw new Error('Could not connect to database after 10 attempts');
    }

    // Initialize database schema and seed data
    await initDatabase();

    // Start Express server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Campus Connect API running on port ${PORT}`);
      console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
