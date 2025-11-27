// --- server.js FILE ---
require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const MemoryStore = require('memorystore')(session);

// Import routes
const authRoutes = require('./server/routes/auth');
const apiRoutes = require('./server/routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middleware ---
// 1. Body Parsers (to read JSON and form data)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. Session Management
app.use(session({
    secret: process.env.SESSION_SECRET,
    cookie: { maxAge: 86400000 }, // 24 hours
    store: new MemoryStore({
      checkPeriod: 86400000 // prune expired entries every 24h
    }),
    resave: false,
    saveUninitialized: false
}));

// 3. Serve Static Files (HTML, CSS, Client-side JS)
// This tells Express to serve everything in the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// --- Routes ---
// API routes (e.g., /api/players, /api/events)
app.use('/api', apiRoutes);

// Auth routes (e.g., /auth/login, /auth/logout)
app.use('/auth', authRoutes);

// --- Server Start ---
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});