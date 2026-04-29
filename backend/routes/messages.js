const express = require('express');
const pool = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/messages/conversations - List all conversations for current user
router.get('/conversations', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        c.id,
        c.name,
        c.is_group,
        c.created_at,
        (SELECT COUNT(*) FROM conversation_members WHERE conversation_id = c.id) as member_count,
        (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY sent_at DESC LIMIT 1) as last_message,
        (SELECT u.name FROM messages m JOIN users u ON m.sender_id = u.id WHERE m.conversation_id = c.id ORDER BY m.sent_at DESC LIMIT 1) as last_sender,
        (SELECT sent_at FROM messages WHERE conversation_id = c.id ORDER BY sent_at DESC LIMIT 1) as last_message_at,
        (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id AND sender_id != $1 AND sent_at > COALESCE(
          (SELECT MAX(sent_at) FROM messages WHERE conversation_id = c.id AND sender_id = $1), '1970-01-01'
        )) as unread_count
       FROM conversations c
       JOIN conversation_members cm ON c.id = cm.conversation_id
       WHERE cm.user_id = $1
       ORDER BY last_message_at DESC NULLS LAST`,
      [req.user.id]
    );

    // Get online status for DM conversations
    const conversations = await Promise.all(result.rows.map(async (conv) => {
      let isOnline = false;
      if (!conv.is_group) {
        const otherUser = await pool.query(
          `SELECT u.is_online, u.name FROM users u
           JOIN conversation_members cm ON u.id = cm.user_id
           WHERE cm.conversation_id = $1 AND u.id != $2
           LIMIT 1`,
          [conv.id, req.user.id]
        );
        if (otherUser.rows.length > 0) {
          isOnline = otherUser.rows[0].is_online;
          // For DM, use the other person's name
          conv.name = otherUser.rows[0].name;
        }
      }

      return {
        ...conv,
        is_online: isOnline,
        unread_count: parseInt(conv.unread_count) || 0,
        member_count: parseInt(conv.member_count) || 0,
      };
    }));

    res.json(conversations);

  } catch (err) {
    console.error('Get conversations error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// GET /api/messages/:conversationId - Get messages in a conversation
router.get('/:conversationId', authMiddleware, async (req, res) => {
  try {
    // Verify user is a member
    const member = await pool.query(
      `SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2`,
      [req.params.conversationId, req.user.id]
    );

    if (member.rows.length === 0) {
      return res.status(403).json({ error: 'You are not a member of this conversation.' });
    }

    const result = await pool.query(
      `SELECT m.id, m.content, m.sent_at, m.sender_id,
              u.name as sender_name
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.conversation_id = $1
       ORDER BY m.sent_at ASC`,
      [req.params.conversationId]
    );

    res.json(result.rows);

  } catch (err) {
    console.error('Get messages error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

// POST /api/messages - Send a message
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { conversationId, content } = req.body;

    if (!conversationId || !content) {
      return res.status(400).json({ error: 'conversationId and content are required.' });
    }

    // Verify user is a member
    const member = await pool.query(
      `SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2`,
      [conversationId, req.user.id]
    );

    if (member.rows.length === 0) {
      return res.status(403).json({ error: 'You are not a member of this conversation.' });
    }

    const result = await pool.query(
      `INSERT INTO messages (conversation_id, sender_id, content)
       VALUES ($1, $2, $3)
       RETURNING id, conversation_id, sender_id, content, sent_at`,
      [conversationId, req.user.id, content]
    );

    // Log activity
    await pool.query(
      `INSERT INTO activity_log (user_id, type, description, emoji)
       VALUES ($1, 'message', $2, '💬')`,
      [req.user.id, `Sent a message in conversation`]
    );

    res.status(201).json(result.rows[0]);

  } catch (err) {
    console.error('Send message error:', err.message);
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
