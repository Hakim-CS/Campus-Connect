const express = require('express');
const pool = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/matches - Get discovery profiles (users not yet swiped on)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.age, u.university, u.degree, u.year,
              u.bio, u.location, u.avatar_url, u.interests, u.study_goals,
              u.study_style, u.availability, u.is_online
       FROM users u
       WHERE u.id != $1
         AND u.id NOT IN (
           SELECT target_user_id FROM matches WHERE user_id = $1
         )
       ORDER BY u.created_at DESC`,
      [req.user.id]
    );

    // Calculate a simple compatibility score
    const currentUser = await pool.query('SELECT interests FROM users WHERE id = $1', [req.user.id]);
    const myInterests = currentUser.rows[0]?.interests || [];

    const profiles = result.rows.map(profile => {
      const sharedInterests = (profile.interests || []).filter(i =>
        myInterests.some(mi => mi.toLowerCase() === i.toLowerCase())
      );
      const compatibility = Math.min(
        95,
        Math.max(70, Math.round((sharedInterests.length / Math.max(myInterests.length, 1)) * 100 + 70))
      );

      return { ...profile, compatibility };
    });

    res.json(profiles);

  } catch (err) {
    console.error('Get matches error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// POST /api/matches - Swipe on a user (accept/reject)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { targetUserId, action } = req.body;

    if (!targetUserId || !['accept', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'targetUserId and action (accept/reject) are required.' });
    }

    // Record the swipe
    await pool.query(
      `INSERT INTO matches (user_id, target_user_id, action)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, target_user_id) DO UPDATE SET action = $3`,
      [req.user.id, targetUserId, action]
    );

    // Check for mutual match
    let isMatch = false;
    if (action === 'accept') {
      const mutual = await pool.query(
        `SELECT id FROM matches
         WHERE user_id = $1 AND target_user_id = $2 AND action = 'accept'`,
        [targetUserId, req.user.id]
      );
      isMatch = mutual.rows.length > 0;

      // If mutual match, create a conversation
      if (isMatch) {
        const existingConv = await pool.query(
          `SELECT c.id FROM conversations c
           JOIN conversation_members cm1 ON c.id = cm1.conversation_id AND cm1.user_id = $1
           JOIN conversation_members cm2 ON c.id = cm2.conversation_id AND cm2.user_id = $2
           WHERE c.is_group = false`,
          [req.user.id, targetUserId]
        );

        if (existingConv.rows.length === 0) {
          const targetUser = await pool.query('SELECT name FROM users WHERE id = $1', [targetUserId]);
          const currentUser = await pool.query('SELECT name FROM users WHERE id = $1', [req.user.id]);

          const conv = await pool.query(
            `INSERT INTO conversations (name, is_group) VALUES ($1, false) RETURNING id`,
            [targetUser.rows[0].name]
          );

          await pool.query(
            `INSERT INTO conversation_members (conversation_id, user_id) VALUES ($1, $2), ($1, $3)`,
            [conv.rows[0].id, req.user.id, targetUserId]
          );

          // Log activity
          await pool.query(
            `INSERT INTO activity_log (user_id, type, description, emoji)
             VALUES ($1, 'match', $2, '✨')`,
            [req.user.id, `New match with ${targetUser.rows[0].name}!`]
          );
        }
      }
    }

    res.json({ success: true, action, isMatch });

  } catch (err) {
    console.error('Create match error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// GET /api/matches/connections - Get mutual matches (accepted by both)
router.get('/connections', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.age, u.university, u.degree, u.year,
              u.bio, u.avatar_url, u.interests, u.is_online
       FROM users u
       WHERE u.id IN (
         SELECT m1.target_user_id
         FROM matches m1
         JOIN matches m2 ON m1.user_id = m2.target_user_id AND m1.target_user_id = m2.user_id
         WHERE m1.user_id = $1 AND m1.action = 'accept' AND m2.action = 'accept'
       )`,
      [req.user.id]
    );

    res.json(result.rows);

  } catch (err) {
    console.error('Get connections error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
