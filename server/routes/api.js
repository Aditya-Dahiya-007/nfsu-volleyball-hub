// --- server/routes/api.js FILE ---
const express = require('express');
const db = require('../db');
const router = express.Router();

// Middleware to check if user is logged in (for admin routes)
const checkAuth = (req, res, next) => {
  if (req.session.isLoggedIn) {
    next(); // User is authenticated, proceed
  } else {
    res.status(401).json({ message: 'Unauthorized. Please log in.' });
  }
};

// --- Player Routes ---
// GET /api/players (Public)
router.get('/players', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM players ORDER BY name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// POST /api/players (Admin only)
router.post('/players', checkAuth, async (req, res) => {
  const { name, position, jersey_number, academic_year, image_url } = req.body;
  const query = 'INSERT INTO players (name, position, jersey_number, academic_year, image_url) VALUES (?, ?, ?, ?, ?)';
  try {
    await db.query(query, [name, position, jersey_number, academic_year, image_url]);
    res.status(201).json({ message: 'Player added successfully!' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// --- Event Routes ---
// GET /api/events (Public)
router.get('/events', async (req, res) => {
  const { completed, event_type } = req.query;
  let query = 'SELECT * FROM events';
  const params = [];

  if (completed || event_type) {
    query += ' WHERE';
    if (completed) {
      query += ' is_completed = ?';
      params.push(completed === 'true');
    }
    if (event_type) {
      query += (completed ? ' AND' : '') + ' event_type = ?';
      params.push(event_type);
    }
  }
  
  query += ' ORDER BY event_date DESC';

  try {
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// POST /api/events (Admin only)
router.post('/events', checkAuth, async (req, res) => {
  const { event_type, title, event_date, location, opponent_name } = req.body;
  const query = 'INSERT INTO events (event_type, title, event_date, location, opponent_name) VALUES (?, ?, ?, ?, ?)';
  try {
    await db.query(query, [event_type, title, event_date, location, opponent_name]);
    res.status(201).json({ message: 'Event added successfully!' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// PUT /api/events/:id (Update scores - Admin only)
router.put('/events/:id', checkAuth, async (req, res) => {
  const { id } = req.params;
  const { our_score, opponent_score } = req.body;
  const query = 'UPDATE events SET our_score = ?, opponent_score = ?, is_completed = true WHERE event_id = ?';
  try {
    await db.query(query, [our_score, opponent_score, id]);
    res.json({ message: 'Match score updated!' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;