const pool = require('./db');
const bcrypt = require('bcryptjs');

async function initDatabase() {
  const client = await pool.connect();

  try {
    console.log('🔄 Initializing database schema...');

    // Create tables
    await client.query(`
      -- Users table
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(100) NOT NULL,
        age INTEGER,
        university VARCHAR(255),
        degree VARCHAR(255),
        year VARCHAR(50),
        bio TEXT,
        location VARCHAR(255),
        avatar_url VARCHAR(500),
        interests TEXT[] DEFAULT '{}',
        study_goals TEXT[] DEFAULT '{}',
        study_style VARCHAR(50) DEFAULT 'Collaborative',
        availability VARCHAR(50) DEFAULT 'Flexible',
        is_online BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW()
      );

      -- Matches table (swipe system)
      CREATE TABLE IF NOT EXISTS matches (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        target_user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        action VARCHAR(10) NOT NULL CHECK (action IN ('accept', 'reject')),
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, target_user_id)
      );

      -- Conversations table
      CREATE TABLE IF NOT EXISTS conversations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255),
        is_group BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW()
      );

      -- Conversation members
      CREATE TABLE IF NOT EXISTS conversation_members (
        conversation_id INTEGER REFERENCES conversations(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        joined_at TIMESTAMP DEFAULT NOW(),
        PRIMARY KEY (conversation_id, user_id)
      );

      -- Messages table
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        conversation_id INTEGER REFERENCES conversations(id) ON DELETE CASCADE,
        sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        sent_at TIMESTAMP DEFAULT NOW()
      );

      -- Study goals table
      CREATE TABLE IF NOT EXISTS study_goals (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        subject VARCHAR(255) NOT NULL,
        progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
        deadline VARCHAR(100),
        emoji VARCHAR(10) DEFAULT '📚',
        created_at TIMESTAMP DEFAULT NOW()
      );

      -- Activity log
      CREATE TABLE IF NOT EXISTS activity_log (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL,
        description TEXT NOT NULL,
        emoji VARCHAR(10) DEFAULT '📌',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    console.log('✅ Database schema created successfully');

    // Check if seed data already exists
    const userCount = await client.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCount.rows[0].count) > 0) {
      console.log('ℹ️  Seed data already exists, skipping...');
      return;
    }

    console.log('🌱 Seeding sample data...');

    // Hash password for all sample users
    const passwordHash = await bcrypt.hash('password123', 10);

    // Insert sample users
    const users = await client.query(`
      INSERT INTO users (email, password_hash, name, age, university, degree, year, bio, location, avatar_url, interests, study_goals, study_style, availability, is_online)
      VALUES
        ('alex@stanford.edu', $1, 'Alex Johnson', 21, 'Stanford University', 'Computer Science', 'Junior',
         'Passionate about web development and machine learning. Always excited to collaborate on innovative projects and help fellow students succeed!',
         'Palo Alto, CA', '/avatars/alex.jpg',
         ARRAY['React', 'Node.js', 'Machine Learning', 'UI/UX Design', 'Mobile Development'],
         ARRAY['Master React Native', 'Complete AI/ML specialization', 'Build startup MVP', 'Contribute to open source'],
         'Collaborative', 'Flexible', true),

        ('emma@stanford.edu', $1, 'Emma Chen', 20, 'Stanford University', 'Computer Science', 'Junior',
         'Passionate about creating user-friendly applications and exploring AI. Looking for study partners for group projects and exam prep! Always down for coding sessions with coffee ☕️ 🚀',
         '0.5 miles away', '/avatars/emma.jpg',
         ARRAY['React', 'Machine Learning', 'UI/UX', 'Mobile Dev'],
         ARRAY['Master React Native', 'Complete ML course', 'Build portfolio', 'Ace algorithms'],
         'Collaborative', 'Flexible', true),

        ('marcus@stanford.edu', $1, 'Marcus Rodriguez', 21, 'Stanford University', 'Data Science', 'Senior',
         'Data science enthusiast with a love for solving complex problems. Always ready to collaborate on challenging projects! Love turning data into stories 📊✨',
         '1.2 miles away', '/avatars/marcus.jpg',
         ARRAY['Python', 'Statistics', 'Data Viz', 'Deep Learning'],
         ARRAY['Master TensorFlow', 'Complete thesis', 'Land internship', 'Publish research'],
         'Independent', 'Mornings', false),

        ('sophia@berkeley.edu', $1, 'Sophia Williams', 19, 'UC Berkeley', 'Psychology & Neuroscience', 'Sophomore',
         'Fascinated by how the mind works and passionate about mental health research. Looking for study buddies who love discussing psychology theories over bubble tea! 🧠💫',
         '2.1 miles away', '/avatars/sophia.jpg',
         ARRAY['Cognitive Science', 'Research Methods', 'SPSS', 'Behavioral Analysis'],
         ARRAY['Ace statistics', 'Join research lab', 'Learn R programming', 'Present at conference'],
         'Collaborative', 'Evenings', true),

        ('alex.t@mit.edu', $1, 'Alex Thompson', 22, 'MIT', 'Mechanical Engineering', 'Senior',
         'Engineering student who loves building things that make a difference. Currently working on sustainable energy solutions. Always excited to brainstorm innovative ideas! 🔧⚡️',
         '3.5 miles away', '/avatars/alex-t.jpg',
         ARRAY['Robotics', 'CAD Design', 'Arduino', 'Sustainability'],
         ARRAY['Master thermodynamics', 'Build senior project', 'Learn advanced materials', 'Get into grad school'],
         'Independent', 'Flexible', false),

        ('maya@harvard.edu', $1, 'Maya Patel', 20, 'Harvard University', 'Business & Economics', 'Junior',
         'Future entrepreneur passionate about creating businesses that solve real-world problems. Love connecting with like-minded innovators and discussing the latest trends! 💼🌟',
         '1.8 miles away', '/avatars/maya.jpg',
         ARRAY['Entrepreneurship', 'Finance', 'Marketing', 'Social Impact'],
         ARRAY['Master financial modeling', 'Launch startup idea', 'Network with VCs', 'Study abroad prep'],
         'Collaborative', 'Afternoons', true)
      RETURNING id, name
    `, [passwordHash]);

    const userIds = users.rows;
    console.log(`✅ Created ${userIds.length} sample users`);

    // Get Alex's ID (first user, the "logged-in" user)
    const alexId = userIds[0].id;
    const emmaId = userIds[1].id;
    const marcusId = userIds[2].id;
    const sophiaId = userIds[3].id;

    // Insert study goals for Alex
    await client.query(`
      INSERT INTO study_goals (user_id, subject, progress, deadline, emoji) VALUES
        ($1, 'Machine Learning', 75, '3 days', '🤖'),
        ($1, 'Database Design', 40, '1 week', '🗄️'),
        ($1, 'Mobile Development', 90, '2 days', '📱')
    `, [alexId]);
    console.log('✅ Created study goals');

    // Insert activity log for Alex
    await client.query(`
      INSERT INTO activity_log (user_id, type, description, emoji, created_at) VALUES
        ($1, 'match', 'New match with Sarah from Computer Science', '✨', NOW() - INTERVAL '2 minutes'),
        ($1, 'study', 'Completed 2-hour study session for Physics', '🚀', NOW() - INTERVAL '1 hour'),
        ($1, 'message', 'New message in "Data Structures Study Group"', '💬', NOW() - INTERVAL '3 hours'),
        ($1, 'goal', 'Achieved goal: Complete React Native course', '🎯', NOW() - INTERVAL '1 day')
    `, [alexId]);
    console.log('✅ Created activity log');

    // Create conversations
    const conv1 = await client.query(`
      INSERT INTO conversations (name, is_group) VALUES ('Emma Chen', false) RETURNING id
    `);
    const conv2 = await client.query(`
      INSERT INTO conversations (name, is_group) VALUES ('CS Study Group', true) RETURNING id
    `);
    const conv3 = await client.query(`
      INSERT INTO conversations (name, is_group) VALUES ('Sophia Williams', false) RETURNING id
    `);
    const conv4 = await client.query(`
      INSERT INTO conversations (name, is_group) VALUES ('Data Science Bootcamp', true) RETURNING id
    `);

    // Add members to conversations
    await client.query(`
      INSERT INTO conversation_members (conversation_id, user_id) VALUES
        ($1, $5), ($1, $6),
        ($2, $5), ($2, $6), ($2, $7),
        ($3, $5), ($3, $8),
        ($4, $5), ($4, $7), ($4, $8)
    `, [conv1.rows[0].id, conv2.rows[0].id, conv3.rows[0].id, conv4.rows[0].id, alexId, emmaId, marcusId, sophiaId]);
    console.log('✅ Created conversations');

    // Add sample messages
    await client.query(`
      INSERT INTO messages (conversation_id, sender_id, content, sent_at) VALUES
        ($1, $5, 'Hey Emma! Want to study for the ML exam?', NOW() - INTERVAL '10 minutes'),
        ($1, $6, 'Hey! Are you free to study for the ML exam tomorrow?', NOW() - INTERVAL '2 minutes'),
        ($2, $7, 'Just shared the notes from today''s lecture', NOW() - INTERVAL '15 minutes'),
        ($2, $5, 'Thanks Marcus! These are really helpful', NOW() - INTERVAL '12 minutes'),
        ($3, $5, 'Hey Sophia, thanks for the help!', NOW() - INTERVAL '1 hour'),
        ($3, $8, 'Thanks for the help with the assignment! 🙏', NOW() - INTERVAL '1 hour'),
        ($4, $8, 'Who wants to form a project team?', NOW() - INTERVAL '2 hours')
    `, [conv1.rows[0].id, conv2.rows[0].id, conv3.rows[0].id, conv4.rows[0].id, alexId, emmaId, marcusId, sophiaId]);
    console.log('✅ Created messages');

    console.log('🎉 Database initialization complete!');

  } catch (err) {
    console.error('❌ Database initialization error:', err.message);
    throw err;
  } finally {
    client.release();
  }
}

module.exports = initDatabase;
