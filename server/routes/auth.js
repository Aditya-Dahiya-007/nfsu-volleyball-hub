// --- server/routes/auth.js FILE ---
const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const router = express.Router();

// POST /auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  console.log('Login attempt:', { username, password });
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  try {
    // 1. Find the user
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    const user = rows[0];
    console.log('User found in DB:', user);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // 2. Compare the password
    const match = await bcrypt.compare(password, user.password_hash);
    console.log('Result of bcrypt.compare:', match);
    if (match) {
      // 3. Store user in session
      req.session.isLoggedIn = true;
      req.session.username = user.username;
      req.session.userId = user.user_id;
      res.json({ message: 'Login successful!' });
    } else {
      res.status(401).json({ message: 'Invalid credentials.' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error during login.', error: err.message });
  }
});

// POST /auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ message: 'Could not log out.' });
    }
    res.clearCookie('connect.sid'); // Clear the session cookie
    res.json({ message: 'Logout successful.' });
  });
});

// GET /auth/status (Check if user is logged in)
router.get('/status', (req, res) => {
  if (req.session.isLoggedIn) {
    res.json({ loggedIn: true, username: req.session.username });
  } else {
    res.json({ loggedIn: false });
  }
});

module.exports = router;