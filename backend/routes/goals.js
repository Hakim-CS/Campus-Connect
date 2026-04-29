const express = require('express');
const pool = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/goals - Get current user's study goals
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, subject, progress, deadline, emoji, created_at
       FROM study_goals
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);

  } catch (err) {
    console.error('Get goals error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// POST /api/goals - Create a new study goal
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { subject, progress, deadline, emoji } = req.body;

    if (!subject) {
      return res.status(400).json({ error: 'Subject is required.' });
    }

    const result = await pool.query(
      `INSERT INTO study_goals (user_id, subject, progress, deadline, emoji)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, subject, progress, deadline, emoji, created_at`,
      [req.user.id, subject, progress || 0, deadline || null, emoji || '📚']
    );

    // Log activity
    await pool.query(
      `INSERT INTO activity_log (user_id, type, description, emoji)
       VALUES ($1, 'goal', $2, '🎯')`,
      [req.user.id, `Created new study goal: ${subject}`]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error('Create goal error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// PUT /api/goals/:id - Update a study goal
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { subject, progress, deadline, emoji } = req.body;

    // Verify ownership
    const existing = await pool.query(
      'SELECT id FROM study_goals WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Goal not found.' });
    }

    const result = await pool.query(
      `UPDATE study_goals SET
        subject = COALESCE($1, subject),
        progress = COALESCE($2, progress),
        deadline = COALESCE($3, deadline),
        emoji = COALESCE($4, emoji)
       WHERE id = $5 AND user_id = $6
       RETURNING id, subject, progress, deadline, emoji, created_at`,
      [subject, progress, deadline, emoji, req.params.id, req.user.id]
    );

    // Log if completed
    if (progress >= 100) {
      await pool.query(
        `INSERT INTO activity_log (user_id, type, description, emoji)
         VALUES ($1, 'goal', $2, '🏆')`,
        [req.user.id, `Completed study goal: ${result.rows[0].subject}`]
      );
    }

    res.json(result.rows[0]);

  } catch (err) {
    console.error('Update goal error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// DELETE /api/goals/:id - Delete a study goal
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM study_goals WHERE id = $1 AND user_id = $2 RETURNING id, subject',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Goal not found.' });
    }

    res.json({ message: 'Goal deleted successfully.', deleted: result.rows[0] });

  } catch (err) {
    console.error('Delete goal error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
