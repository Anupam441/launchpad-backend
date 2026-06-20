/* ==========================================================================
   LAUNCHPAD HACKATHON — simple backend
   Saves registration form submissions to a real SQLite database
   (data/launchpad.db) using Node's built-in node:sqlite module —
   no extra install, no separate database server needed.
   ========================================================================== */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const app = express();
const PORT = process.env.PORT || 4000;
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'launchpad.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(DB_FILE);

db.exec(`
  CREATE TABLE IF NOT EXISTS registrations (
    id          TEXT PRIMARY KEY,
    teamName    TEXT NOT NULL,
    leaderName  TEXT NOT NULL,
    email       TEXT NOT NULL UNIQUE,
    college     TEXT,
    track       TEXT,
    members     TEXT,
    submittedAt TEXT NOT NULL
  )
`);

app.use(cors());
app.use(express.json());

/* ---------- routes ---------- */

// health check — open http://localhost:4000/api/health in a browser to test
app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Backend is running (SQLite)' });
});

// submit a registration (called by the form on index.html)
app.post('/api/register', (req, res) => {
  const { teamName, leaderName, email, college, track, members } = req.body || {};

  if (!teamName || !leaderName || !email) {
    return res.status(400).json({ error: 'teamName, leaderName and email are required.' });
  }

  const existing = db
    .prepare('SELECT id FROM registrations WHERE LOWER(email) = LOWER(?)')
    .get(String(email).trim());

  if (existing) {
    return res.status(409).json({ error: 'This email has already registered a team.' });
  }

  const entry = {
    id: Date.now().toString(),
    teamName: String(teamName).trim(),
    leaderName: String(leaderName).trim(),
    email: String(email).trim(),
    college: (college || '').trim(),
    track: (track || '').trim(),
    members: (members || '').trim(),
    submittedAt: new Date().toISOString()
  };

  db.prepare(`
    INSERT INTO registrations (id, teamName, leaderName, email, college, track, members, submittedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(entry.id, entry.teamName, entry.leaderName, entry.email, entry.college, entry.track, entry.members, entry.submittedAt);

  res.status(201).json({ message: 'Registered successfully!', entry });
});

// list all registrations — simple "admin view"
// open http://localhost:4000/api/registrations in a browser to see submissions
app.get('/api/registrations', (req, res) => {
  const rows = db.prepare('SELECT * FROM registrations ORDER BY submittedAt DESC').all();
  res.json(rows);
});

app.listen(PORT, () => {
  console.log(`✅ Launchpad backend running at http://localhost:${PORT}`);
  console.log(`   Database file: ${DB_FILE}`);
  console.log(`   Try it: http://localhost:${PORT}/api/health`);
});
