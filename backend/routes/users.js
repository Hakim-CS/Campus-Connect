const express = require('express');
const pool = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/users - List all users (for admin/discovery)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, age, university, degree, year, bio, location,
              avatar_url, interests, study_goals, study_style, availability,
              is_online, created_at
       FROM users
       WHERE id != $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);

  } catch (err) {
    console.error('Get users error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// GET /api/users/:id - Get a specific user profile
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, age, university, degree, year, bio, location,
              avatar_url, interests, study_goals, study_style, availability,
              is_online, created_at
       FROM users WHERE id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json(result.rows[0]);

  } catch (err) {
    console.error('Get user error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// PUT /api/users/:id - Update user profile
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    // Only allow users to update their own profile
    if (parseInt(req.params.id) !== req.user.id) {
      return res.status(403).json({ error: 'You can only update your own profile.' });
    }

    const { name, age, university, degree, year, bio, location, interests, study_goals, study_style, availability } = req.body;

    const result = await pool.query(
      `UPDATE users SET
        name = COALESCE($1, name),
        age = COALESCE($2, age),
        university = COALESCE($3, university),
        degree = COALESCE($4, degree),
        year = COALESCE($5, year),
        bio = COALESCE($6, bio),
        location = COALESCE($7, location),
        interests = COALESCE($8, interests),
        study_goals = COALESCE($9, study_goals),
        study_style = COALESCE($10, study_style),
        availability = COALESCE($11, availability)
       WHERE id = $12
       RETURNING id, email, name, age, university, degree, year, bio, location,
                 avatar_url, interests, study_goals, study_style, availability,
                 is_online, created_at`,
      [name, age, university, degree, year, bio, location, interests, study_goals, study_style, availability, req.user.id]
    );

    res.json(result.rows[0]);

  } catch (err) {
    console.error('Update user error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
